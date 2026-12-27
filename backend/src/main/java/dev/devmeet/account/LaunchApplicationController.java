package dev.devmeet.account;

import dev.devmeet.common.ApiException;
import dev.devmeet.common.MemberAccess;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/launch-application")
public class LaunchApplicationController {
  private final MemberAccess access;
  private final JdbcTemplate jdbc;

  public LaunchApplicationController(MemberAccess access, JdbcTemplate jdbc) {
    this.access = access;
    this.jdbc = jdbc;
  }

  public record ApplicationRequest(
      @NotBlank @Size(max = 30) String nickname,
      @NotNull @Min(19) @Max(80) Integer age,
      @NotBlank @Email @Size(max = 254) String contactEmail) {}

  public record ApplicationStatus(boolean kakaoAuthenticated, boolean submitted) {}

  @GetMapping
  public ApplicationStatus status(Authentication authentication) {
    if (!isKakao(authentication)) return new ApplicationStatus(false, false);
    var id = access.account(authentication.getName()).getId().toString();
    var count = jdbc.queryForObject(
        "SELECT COUNT(*) FROM launch_applications WHERE account_id=UUID_TO_BIN(?)",
        Integer.class,
        id);
    return new ApplicationStatus(true, count > 0);
  }

  @PutMapping
  public ApplicationStatus submit(
      Authentication authentication, @Valid @RequestBody ApplicationRequest input) {
    if (!isKakao(authentication))
      throw new ApiException(HttpStatus.FORBIDDEN, "카카오 로그인 후 신청해 주세요.");
    var id = access.account(authentication.getName()).getId().toString();
    jdbc.update(
        """
        INSERT INTO launch_applications (account_id, nickname, age, contact_email)
        VALUES (UUID_TO_BIN(?), ?, ?, ?)
        ON DUPLICATE KEY UPDATE account_id = account_id
        """,
        id, input.nickname().strip(), input.age(), input.contactEmail().strip());
    return new ApplicationStatus(true, true);
  }

  private boolean isKakao(Authentication authentication) {
    return authentication instanceof OAuth2AuthenticationToken oauth
        && oauth.isAuthenticated()
        && "kakao".equals(oauth.getAuthorizedClientRegistrationId());
  }
}
