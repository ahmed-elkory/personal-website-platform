package com.myportfolio.security;

import com.myportfolio.user.User;
import com.myportfolio.user.UserRepository;
import com.myportfolio.user.UserRole;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import com.myportfolio.auth.dto.CsrfResponse;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;

import static org.junit.jupiter.api.Assertions.assertThrows;


@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class JsonLoginAuthenticationFilterIntegrationTest {

    private static final String ADMIN_EMAIL = "admin-test@example.com";
    private static final String CORRECT_PASSWORD = "StrongPassword123";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private LoginRateLimiter loginRateLimiter;

    @BeforeEach
    void setUp() {

        loginRateLimiter.reset();

        userRepository.deleteAll();
        userRepository.flush();


        User admin = new User(
                ADMIN_EMAIL,
                passwordEncoder.encode(CORRECT_PASSWORD),
                UserRole.ADMIN
        );

        userRepository.saveAndFlush(admin);
    }

    @Test
    void shouldLoginWithValidCredentialsAndChangeSessionId()
            throws Exception {

        MockHttpSession session = new MockHttpSession();

        String originalSessionId = session.getId();

        MvcResult result = mockMvc.perform(
                        post("/api/auth/login")
                                .session(session)
                                .with(request -> {
                                    request.setRequestedSessionId(originalSessionId);
                                    request.setRequestedSessionIdFromCookie(true);
                                    request.setRequestedSessionIdValid(true);
                                    return request;
                                })
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                        {
                                            "email": "admin-test@example.com",
                                            "password": "StrongPassword123"
                                        }
                                        """)
                )
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON
                ))
                .andExpect(jsonPath("$.authenticated").value(true))
                .andReturn();

        assertNotEquals(
                originalSessionId,
                session.getId(),
                "Session ID should change after successful authentication."
        );

        assertNotNull(
                result.getRequest().getSession(false),
                "An authenticated session should exist."
        );
    }

    @Test
    void shouldRejectLoginWithIncorrectPassword() throws Exception {

        mockMvc.perform(
                        post("/api/auth/login")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "email": "admin-test@example.com",
                                        "password": "WrongPassword123"
                                    }
                                    """)
                )
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message")
                        .value("Invalid email or password."));
    }


    @Test
    void shouldRejectLoginWithUnknownEmail() throws Exception {

        mockMvc.perform(
                        post("/api/auth/login")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "email": "unknown@example.com",
                                        "password": "StrongPassword123"
                                    }
                                    """)
                )
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message")
                        .value("Invalid email or password."));
    }


    @Test
    void shouldRejectLoginWithMalformedJson() throws Exception {

        mockMvc.perform(
                        post("/api/auth/login")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {"email":
                                    """)
                )
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message")
                        .value("Invalid email or password."));
    }

    @Test
    void shouldRejectLoginWithoutEmail() throws Exception {

        mockMvc.perform(
                        post("/api/auth/login")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "password": "StrongPassword123"
                                    }
                                    """)
                )
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message")
                        .value("Invalid email or password."));
    }

    @Test
    void shouldRejectLoginWithoutPassword() throws Exception {

        mockMvc.perform(
                        post("/api/auth/login")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "email": "admin-test@example.com"
                                    }
                                    """)
                )
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message")
                        .value("Invalid email or password."));
    }



    @Test
    void shouldRejectLoginWithoutCsrfToken() throws Exception {

        mockMvc.perform(
                        post("/api/auth/login")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "email": "admin-test@example.com",
                                        "password": "StrongPassword123"
                                    }
                                    """)
                )
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }



    @Test
    void shouldRejectUnauthenticatedRequestToMe() throws Exception {

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON
                ))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.message")
                        .value("Authentication is required."));
    }


    @Test
    void shouldReturnCurrentAdministratorAfterLogin() throws Exception {

        MockHttpSession session = new MockHttpSession();
        String originalSessionId = session.getId();

        MvcResult loginResult = mockMvc.perform(
                        post("/api/auth/login")
                                .session(session)
                                .with(request -> {
                                    request.setRequestedSessionId(originalSessionId);
                                    request.setRequestedSessionIdFromCookie(true);
                                    request.setRequestedSessionIdValid(true);
                                    return request;
                                })
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "email": "admin-test@example.com",
                                        "password": "StrongPassword123"
                                    }
                                    """)
                )
                .andExpect(status().isOk())
                .andReturn();

        MockHttpSession authenticatedSession =
                (MockHttpSession) loginResult.getRequest().getSession(false);

        assertNotNull(authenticatedSession);

        mockMvc.perform(
                        get("/api/auth/me")
                                .session(authenticatedSession)
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.authenticated").value(true))
                .andExpect(jsonPath("$.email").value(ADMIN_EMAIL))
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(header().string("Cache-Control", "no-store"));
    }



    @Test
    void shouldAccessAdminExperiencesAfterSuccessfulLogin() throws Exception {

        MockHttpSession session = new MockHttpSession();

        // Authenticate through the actual login endpoint.
        MvcResult loginResult = mockMvc.perform(
                        post("/api/auth/login")
                                .session(session)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                {
                                    "email": "admin-test@example.com",
                                    "password": "StrongPassword123"
                                }
                                """)
                )
                .andExpect(status().isOk())
                .andReturn();

        // Retrieve the session established by successful authentication.
        MockHttpSession authenticatedSession =
                (MockHttpSession) loginResult.getRequest().getSession(false);

        assertNotNull(authenticatedSession);

        // Access the protected admin endpoint using that session.
        mockMvc.perform(
                        get("/api/admin/experiences")
                                .session(authenticatedSession)
                )
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON
                ))
                .andExpect(jsonPath("$").isArray());
    }


    @Test
    void shouldRejectExperienceCreationWithInvalidData() throws Exception {

        MockHttpSession authenticatedSession = loginAsAdmin();

        mockMvc.perform(
                        post("/api/admin/experiences")
                                .session(authenticatedSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{}")
                )
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON
                ))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message")
                        .value("The request contains invalid data."))
                .andExpect(jsonPath("$.path")
                        .value("/api/admin/experiences"));
    }

    @Test
    void shouldReturnNotFoundWhenUpdatingNonexistentExperience()
            throws Exception {

        MockHttpSession authenticatedSession = loginAsAdmin();

        mockMvc.perform(
                        put("/api/admin/experiences/999999")
                                .session(authenticatedSession)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                {
                                    "titleEn": "Software Engineer",
                                    "titleAr": "مهندس برمجيات",
                                    "companyEn": "Example Company",
                                    "companyAr": "شركة مثال",
                                    "companyUrl": null,
                                    "startDate": "2025-01",
                                    "endDate": null,
                                    "current": true,
                                    "achievementsEn": "Developing software.",
                                    "achievementsAr": "تطوير البرمجيات.",
                                    "displayOrder": 0,
                                    "technologies": ["Java", "Spring Boot"]
                                }
                                """)
                )
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON
                ))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message")
                        .value("The requested resource was not found."))
                .andExpect(jsonPath("$.path")
                        .value("/api/admin/experiences/999999"));
    }

    @Test
    void shouldReturnNotFoundWhenDeletingNonexistentExperience()
            throws Exception {

        MockHttpSession authenticatedSession = loginAsAdmin();

        mockMvc.perform(
                        delete("/api/admin/experiences/999999")
                                .session(authenticatedSession)
                                .with(csrf())
                )
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON
                ))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message")
                        .value("The requested resource was not found."))
                .andExpect(jsonPath("$.path")
                        .value("/api/admin/experiences/999999"));
    }


    @Test
    void shouldReturnCsrfToken() throws Exception {

        MvcResult result = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON
                ))
                .andExpect(header().string("Cache-Control", "no-store"))
                .andReturn();

        CsrfResponse csrfResponse = objectMapper.readValue(
                result.getResponse().getContentAsString(),
                CsrfResponse.class
        );

        assertEquals("X-CSRF-TOKEN", csrfResponse.headerName());
        assertFalse(csrfResponse.token().isBlank());

        assertNotNull(
                result.getRequest().getSession(false),
                "A session should exist after CSRF token generation."
        );
    }



    @Test
    void shouldLoginUsingFetchedCsrfToken() throws Exception {

        MvcResult csrfResult = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();

        MockHttpSession session =
                (MockHttpSession) csrfResult.getRequest().getSession(false);

        assertNotNull(session);

        CsrfResponse csrfResponse = objectMapper.readValue(
                csrfResult.getResponse().getContentAsString(),
                CsrfResponse.class
        );

        String originalSessionId = session.getId();

        MvcResult loginResult = mockMvc.perform(
                        post("/api/auth/login")
                                .session(session)
                                .with(request -> {
                                    request.setRequestedSessionId(originalSessionId);
                                    request.setRequestedSessionIdFromCookie(true);
                                    request.setRequestedSessionIdValid(true);
                                    return request;
                                })
                                .header(
                                        csrfResponse.headerName(),
                                        csrfResponse.token()
                                )
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "email": "admin-test@example.com",
                                        "password": "StrongPassword123"
                                    }
                                    """)
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.authenticated").value(true))
                .andReturn();

        assertNotEquals(
                originalSessionId,
                session.getId(),
                "Session ID should change after authentication."
        );

        assertNotNull(loginResult.getRequest().getSession(false));
    }



    @Test
    void shouldRotateCsrfTokenAfterSuccessfulLogin() throws Exception {

        MvcResult csrfResult = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();

        MockHttpSession session =
                (MockHttpSession) csrfResult.getRequest().getSession(false);

        assertNotNull(session);

        CsrfResponse originalCsrf = objectMapper.readValue(
                csrfResult.getResponse().getContentAsString(),
                CsrfResponse.class
        );

        String originalSessionId = session.getId();

        MvcResult loginResult = mockMvc.perform(
                        post("/api/auth/login")
                                .session(session)
                                .with(request -> {
                                    request.setRequestedSessionId(originalSessionId);
                                    request.setRequestedSessionIdFromCookie(true);
                                    request.setRequestedSessionIdValid(true);
                                    return request;
                                })
                                .header(
                                        originalCsrf.headerName(),
                                        originalCsrf.token()
                                )
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "email": "admin-test@example.com",
                                        "password": "StrongPassword123"
                                    }
                                    """)
                )
                .andExpect(status().isOk())
                .andReturn();

        MockHttpSession authenticatedSession =
                (MockHttpSession) loginResult.getRequest().getSession(false);

        assertNotNull(authenticatedSession);

        // The old token must no longer be accepted.
        mockMvc.perform(
                        post("/api/auth/logout")
                                .session(authenticatedSession)
                                .header(
                                        originalCsrf.headerName(),
                                        originalCsrf.token()
                                )
                )
                .andExpect(status().isForbidden());

        // Fetch a fresh token after authentication.
        MvcResult freshCsrfResult = mockMvc.perform(
                        get("/api/auth/csrf")
                                .session(authenticatedSession)
                )
                .andExpect(status().isOk())
                .andReturn();

        CsrfResponse freshCsrf = objectMapper.readValue(
                freshCsrfResult.getResponse().getContentAsString(),
                CsrfResponse.class
        );

        assertFalse(freshCsrf.token().isBlank());

        // Keep a marker to verify that logout invalidates the session.
        authenticatedSession.setAttribute("logout-check", "active");

// The fresh token must be accepted.
        mockMvc.perform(
                        post("/api/auth/logout")
                                .session(authenticatedSession)
                                .header(
                                        freshCsrf.headerName(),
                                        freshCsrf.token()
                                )
                )
                .andExpect(status().isNoContent());

// Verify that the authenticated session was invalidated.
        assertThrows(
                IllegalStateException.class,
                () -> authenticatedSession.getAttribute("logout-check"),
                "The authenticated session should be invalidated after logout."
        );
    }


    private MockHttpSession loginAsAdmin() throws Exception {

        MockHttpSession session = new MockHttpSession();

        MvcResult loginResult = mockMvc.perform(
                        post("/api/auth/login")
                                .session(session)
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                {
                                    "email": "admin-test@example.com",
                                    "password": "StrongPassword123"
                                }
                                """)
                )
                .andExpect(status().isOk())
                .andReturn();

        MockHttpSession authenticatedSession =
                (MockHttpSession) loginResult.getRequest().getSession(false);

        assertNotNull(authenticatedSession);

        return authenticatedSession;
    }

    @Test
    void shouldBlockLoginAfterTenFailedAttempts()
            throws Exception {

        String invalidCredentials = """
            {
                "email": "admin-test@example.com",
                "password": "WrongPassword123"
            }
            """;

        for (int attempt = 1; attempt <= 10; attempt++) {
            mockMvc.perform(
                            post("/api/auth/login")
                                    .with(csrf())
                                    .contentType(MediaType.APPLICATION_JSON)
                                    .content(invalidCredentials)
                    )
                    .andExpect(status().isUnauthorized());
        }

        mockMvc.perform(
                        post("/api/auth/login")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(invalidCredentials)
                )
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.status").value(429));
    }

    @Test
    void shouldResetFailedAttemptsAfterSuccessfulLogin() throws Exception {

        String invalidCredentials = """
        {
            "email": "admin-test@example.com",
            "password": "WrongPassword123"
        }
        """;

        for (int attempt = 1; attempt <= 9; attempt++) {
            mockMvc.perform(
                            post("/api/auth/login")
                                    .with(csrf())
                                    .contentType(MediaType.APPLICATION_JSON)
                                    .content(invalidCredentials)
                    )
                    .andExpect(status().isUnauthorized());
        }

        String validCredentials = """
        {
            "email": "admin-test@example.com",
            "password": "%s"
        }
        """.formatted(CORRECT_PASSWORD);

        mockMvc.perform(
                        post("/api/auth/login")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(validCredentials)
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.authenticated").value(true));

        mockMvc.perform(
                        post("/api/auth/login")
                                .with(csrf())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(invalidCredentials)
                )
                .andExpect(status().isUnauthorized());
    }

}
