package dev.devmeet.matching;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;

class MatchingScheduleTest {
  private final MatchingSchedule midnight = new MatchingSchedule(LocalTime.MIDNIGHT, null, null);

  @Test
  void usesTheKoreanDateAtTheConfiguredTime() {
    var schedule = new MatchingSchedule(LocalTime.of(18, 30), null, null);
    var boundary = Instant.parse("2026-12-03T09:30:00Z");
    assertThat(schedule.window(boundary.minusSeconds(1)))
        .isEqualTo(new MatchingSchedule.Window(LocalDate.of(2026, 12, 2), boundary));
    assertThat(schedule.window(boundary))
        .isEqualTo(new MatchingSchedule.Window(
            LocalDate.of(2026, 12, 3), Instant.parse("2026-12-04T09:30:00Z")));
  }

  @Test
  void movingRefreshLaterKeepsTheCurrentDayFromRollingBack() {
    var changed = midnight.reschedule(LocalTime.of(20, 0), Instant.parse("2026-12-03T01:00:00Z"));
    var boundary = Instant.parse("2026-12-04T11:00:00Z");
    assertThat(changed.window(boundary.minusSeconds(1)))
        .isEqualTo(new MatchingSchedule.Window(LocalDate.of(2026, 12, 3), boundary));
    assertThat(changed.window(boundary).day()).isEqualTo(LocalDate.of(2026, 12, 4));
  }

  @Test
  void savingAgainWhileTheCurrentDayIsHeldChoosesAFutureRefresh() {
    var evening = new MatchingSchedule(LocalTime.of(23, 0), null, null);
    var morning = evening.reschedule(LocalTime.of(8, 0), Instant.parse("2026-12-03T12:00:00Z"));
    var now = Instant.parse("2026-12-03T22:30:00Z");
    var changed = morning.reschedule(LocalTime.of(6, 0), now);
    assertThat(changed.window(now))
        .isEqualTo(new MatchingSchedule.Window(
            LocalDate.of(2026, 12, 2), Instant.parse("2026-12-04T21:00:00Z")));
  }
}
