package dev.devmeet.admin;

import dev.devmeet.common.ApiException;
import dev.devmeet.matching.MatchingPresets;
import dev.devmeet.matching.MatchingSchedule;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import java.sql.Timestamp;
import java.time.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/matching")
public class AdminMatchingController {
  private final JdbcTemplate jdbc;
  private final MatchingPresets presets;
  public AdminMatchingController(JdbcTemplate jdbc, MatchingPresets presets) {
    this.jdbc=jdbc; this.presets=presets;
  }

  public record Create(UUID baseId, @NotBlank @Size(max=60) String name,
      @NotNull @Size(max=300) String description,
      @NotNull @Min(0) @Max(100) Integer valuesWeight,
      @NotNull @Min(0) @Max(100) Integer meetingWeight,
      @NotNull @Min(0) @Max(100) Integer contactWeight) {}
  public record Activation(@NotNull UUID id) {}
  public record RefreshTime(@NotNull @Pattern(regexp="(?:[01][0-9]|2[0-3]):[0-5][0-9]") String time) {}

  @GetMapping
  @Transactional(readOnly=true)
  public Object list() {
    Instant now=Instant.now();
    // Only cohorts whose complete seven-day outcome window has elapsed are compared.
    var performance=jdbc.queryForList("""
        SELECT BIN_TO_UUID(b.preset_id) presetId,COUNT(*) recommendations,
               COUNT(DISTINCT b.owner_id) members,
               SUM(CASE WHEN l.sender_id IS NOT NULL THEN 1 ELSE 0 END) likes,
               SUM(CASE WHEN m.id IS NOT NULL THEN 1 ELSE 0 END) matches
        FROM recommendation_batches b
        JOIN recommendations r ON r.owner_id=b.owner_id AND r.day=b.day
        LEFT JOIN likes l ON l.sender_id=r.owner_id AND l.target_id=r.target_id
             AND l.created_at>=b.generated_at AND l.created_at<DATE_ADD(b.generated_at,INTERVAL 7 DAY)
        LEFT JOIN matches m ON
             ((m.first_id=r.owner_id AND m.second_id=r.target_id)
               OR (m.first_id=r.target_id AND m.second_id=r.owner_id))
             AND m.created_at>=b.generated_at AND m.created_at<DATE_ADD(b.generated_at,INTERVAL 7 DAY)
        WHERE b.preset_id IS NOT NULL AND b.generated_at>=? AND b.generated_at<=?
        GROUP BY b.preset_id
        """,Timestamp.from(now.minus(Duration.ofDays(30))),Timestamp.from(now.minus(Duration.ofDays(7))));
    var schedule = MatchingSchedule.load(jdbc);
    return Map.of("presets",presets.list(),"activeId",presets.active().id(),
        "updatedAt",now,"performance",performance,"refreshTime",schedule.time().toString(),
        "nextRefreshAt",schedule.window(now).nextRefreshAt());
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  @Transactional
  public Object create(Principal actor,@Valid @RequestBody Create input) {
    validateWeights(input);
    lockSettings();
    String id=UUID.randomUUID().toString();
    String series=id;
    String name=input.name().strip();
    int version=1;
    if (input.baseId()!=null) {
      var base=presets.get(input.baseId().toString());
      if (base.legacyScoring())
        throw new ApiException(HttpStatus.BAD_REQUEST,"기존 추천 방식은 보존됩니다. 새 프리셋으로 저장해 주세요.");
      series=base.seriesId();
      name=base.name();
      version=nextVersion(series);
    }
    insertPreset(id, series, version, name, input);
    audit(actor,"MATCH_PRESET_CREATE",id,name+" v"+version);
    return presets.get(id);
  }

  @PutMapping("/{id}")
  @Transactional
  public Object edit(Principal actor, @PathVariable UUID id, @Valid @RequestBody Create input) {
    validateWeights(input);
    lockSettings();
    var previous = presets.get(id.toString());
    String replacement = UUID.randomUUID().toString();
    String name = input.name().strip();
    int version = nextVersion(previous.seriesId());
    insertPreset(replacement, previous.seriesId(), version, name, input);
    if (presets.active().id().equals(previous.id())) setActive(replacement);
    jdbc.update("UPDATE matching_presets SET superseded_at=CURRENT_TIMESTAMP(6) WHERE id=UUID_TO_BIN(?)",
        previous.id());
    audit(actor, "MATCH_PRESET_EDIT", replacement, name + " v" + version + " (이전 버전 " + previous.id() + ")");
    return presets.get(replacement);
  }

  @PutMapping("/schedule")
  @Transactional
  public void updateSchedule(Principal actor, @Valid @RequestBody RefreshTime input) {
    lockSettings();
    var schedule = MatchingSchedule.load(jdbc);
    var time = LocalTime.parse(input.time());
    if (schedule.time().equals(time)) return;
    var next = schedule.reschedule(time, Instant.now());
    jdbc.update("""
        UPDATE matching_settings SET refresh_time=?,held_day=?,resume_day=?,
            updated_at=CURRENT_TIMESTAMP(6) WHERE id=1
        """, input.time() + ":00", next.heldDay(), next.resumeDay());
    audit(actor, "MATCH_SCHEDULE_UPDATE", presets.active().id(),
        schedule.time() + " → " + time + " (KST)");
  }

  private void validateWeights(Create input) {
    if (input.valuesWeight()+input.meetingWeight()+input.contactWeight()!=100)
      throw new ApiException(HttpStatus.BAD_REQUEST,"가중치 합계는 100%여야 해요.");
  }

  private int nextVersion(String series) {
    return jdbc.queryForObject(
        "SELECT MAX(version)+1 FROM matching_presets WHERE series_id=UUID_TO_BIN(?)",Integer.class,series);
  }

  private void insertPreset(String id, String series, int version, String name, Create input) {
    jdbc.update("""
        INSERT INTO matching_presets(id,series_id,version,name,description,values_weight,meeting_weight,contact_weight)
        VALUES(UUID_TO_BIN(?),UUID_TO_BIN(?),?,?,?,?,?,?)
        """,id,series,version,name,input.description().strip(),input.valuesWeight(),input.meetingWeight(),input.contactWeight());
  }

  @PutMapping("/active")
  @Transactional
  public void activate(Principal actor,@Valid @RequestBody Activation input) {
    lockSettings();
    var preset=presets.get(input.id().toString());
    setActive(preset.id());
    audit(actor,"MATCH_PRESET_ACTIVATE",preset.id(),preset.name()+" v"+preset.version());
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  @Transactional
  public void delete(Principal actor, @PathVariable UUID id) {
    lockSettings();
    var preset=presets.get(id.toString());
    if (presets.active().id().equals(preset.id()))
      throw new ApiException(HttpStatus.CONFLICT,"적용 중인 프리셋은 삭제할 수 없어요. 다른 프리셋을 먼저 적용해 주세요.");
    jdbc.update("UPDATE matching_presets SET deleted_at=CURRENT_TIMESTAMP(6) WHERE id=UUID_TO_BIN(?)",preset.id());
    audit(actor,"MATCH_PRESET_DELETE",preset.id(),preset.name()+" v"+preset.version());
  }

  private void lockSettings() {
    jdbc.queryForObject("SELECT id FROM matching_settings WHERE id=1 FOR UPDATE",Integer.class);
  }
  private void setActive(String id) {
    jdbc.update("UPDATE matching_settings SET active_preset_id=UUID_TO_BIN(?),updated_at=CURRENT_TIMESTAMP(6) WHERE id=1",id);
  }
  private void audit(Principal actor,String action,String id,String note) {
    jdbc.update("INSERT INTO admin_audit(actor,action,target_id,note) VALUES(?,?,UUID_TO_BIN(?),?)",actor.getName(),action,id,note);
  }
}
