package dev.devmeet;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import dev.devmeet.account.RegistrationService;
import dev.devmeet.account.SocialAccounts;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@ActiveProfiles("integration")
class LaunchApplicationIntegrationTest {
  private static final String APPLICATION = "/api/launch-application";
  private static final String DIRECTORY = "/api/admin/launch-applications";
  private static final String INPUT =
      """
      {"nickname":"새회원","age":28,"contactEmail":"launch@example.test"}
      """;

  @Autowired WebApplicationContext context;
  @Autowired SocialAccounts social;
  @Autowired RegistrationService registration;

  @Test
  void onlyKakaoMembersCanApplyAndOnlyOperatorsCanReadContactDetails() throws Exception {
    var mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    String subject = Long.toUnsignedString(UUID.randomUUID().getLeastSignificantBits());
    var account = social.resolve("kakao", subject, null);
    var memberRoles = AuthorityUtils.createAuthorityList("ROLE_MEMBER");
    var member = new DefaultOAuth2User(memberRoles, java.util.Map.of("email", account.getEmail()), "email");
    var kakao = new MockHttpSession();
    var memberContext = SecurityContextHolder.createEmptyContext();
    memberContext.setAuthentication(new OAuth2AuthenticationToken(member, memberRoles, "kakao"));
    kakao.setAttribute("SPRING_SECURITY_CONTEXT", memberContext);
    var local = registration.register(UUID.randomUUID() + "@example.test", "test-only-password");

    mvc.perform(get(APPLICATION))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.kakaoAuthenticated").value(false));
    mvc.perform(put(APPLICATION).with(user(local.getEmail()).roles("MEMBER")).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(INPUT))
        .andExpect(status().isForbidden());
    mvc.perform(get(APPLICATION).session(kakao))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.submitted").value(false));
    mvc.perform(put(APPLICATION).session(kakao).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(INPUT.replace("28", "18")))
        .andExpect(status().isBadRequest());
    mvc.perform(put(APPLICATION).session(kakao).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(INPUT))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.submitted").value(true));
    mvc.perform(put(APPLICATION).session(kakao).with(csrf())
            .contentType(MediaType.APPLICATION_JSON).content(INPUT.replace("launch@", "changed@")))
        .andExpect(status().isOk());
    mvc.perform(get(APPLICATION).session(kakao))
        .andExpect(jsonPath("$.submitted").value(true))
        .andExpect(jsonPath("$.contactEmail").doesNotExist());
    mvc.perform(get(DIRECTORY).session(kakao)).andExpect(status().isUnauthorized());
    var operator = new MockHttpSession();
    var operatorContext = SecurityContextHolder.createEmptyContext();
    operatorContext.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
        "operator", null, AuthorityUtils.createAuthorityList("ROLE_OPERATOR")));
    operator.setAttribute("DEVMEET_ADMIN_CONTEXT", operatorContext);
    mvc.perform(get(DIRECTORY).session(operator))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[?(@.id == '%s')].contactEmail", account.getId())
            .value(hasItem("launch@example.test")));
  }
}
