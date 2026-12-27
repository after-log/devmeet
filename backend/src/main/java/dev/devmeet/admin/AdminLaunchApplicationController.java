package dev.devmeet.admin;

import java.time.Instant;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/launch-applications")
public class AdminLaunchApplicationController {
  private final JdbcTemplate jdbc;

  public AdminLaunchApplicationController(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  public record Application(
      String id, String nickname, int age, String contactEmail, Instant submittedAt) {}

  @GetMapping
  public List<Application> list() {
    return jdbc.query(
        """
        SELECT BIN_TO_UUID(account_id) AS id, nickname, age, contact_email, submitted_at
        FROM launch_applications
        ORDER BY submitted_at DESC, account_id DESC
        """,
        (rs, row) -> new Application(
            rs.getString("id"),
            rs.getString("nickname"),
            rs.getInt("age"),
            rs.getString("contact_email"),
            rs.getTimestamp("submitted_at").toInstant()));
  }
}
