package dev.devmeet.matching;

import java.time.*;
import org.springframework.jdbc.core.JdbcTemplate;

public record MatchingSchedule(LocalTime time, LocalDate heldDay, LocalDate resumeDay) {
  private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");

  public static MatchingSchedule load(JdbcTemplate jdbc) {
    return jdbc.queryForObject(
        "SELECT refresh_time,held_day,resume_day FROM matching_settings WHERE id=1",
        (rs, row) ->
            new MatchingSchedule(
                rs.getObject("refresh_time", LocalTime.class),
                rs.getObject("held_day", LocalDate.class),
                rs.getObject("resume_day", LocalDate.class)));
  }

  public record Window(LocalDate day, Instant nextRefreshAt) {}

  public Window window(Instant now) {
    if (resumeDay != null && now.isBefore(start(resumeDay, time))) {
      return new Window(heldDay, start(resumeDay, time));
    }
    var seoulNow = now.atZone(SEOUL);
    LocalDate day = seoulNow.toLocalDate();
    if (seoulNow.toLocalTime().isBefore(time)) day = day.minusDays(1);
    return new Window(day, start(day.plusDays(1), time));
  }

  public MatchingSchedule reschedule(LocalTime newTime, Instant now) {
    LocalDate currentDay = window(now).day();
    LocalDate nextDay = now.atZone(SEOUL).toLocalDate();
    if (!start(nextDay, newTime).isAfter(now)) nextDay = nextDay.plusDays(1);
    // Keep the current batch and quota until the new time can begin a fresh day.
    if (!nextDay.isAfter(currentDay)) nextDay = currentDay.plusDays(1);
    return new MatchingSchedule(newTime, currentDay, nextDay);
  }

  private static Instant start(LocalDate day, LocalTime time) {
    return day.atTime(time).atZone(SEOUL).toInstant();
  }
}
