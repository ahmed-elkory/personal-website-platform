package com.myportfolio.security;

import jakarta.servlet.ServletContext;
import jakarta.servlet.SessionCookieConfig;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT
)
@ActiveProfiles("test")
class SessionConfigurationIntegrationTest {

    @Autowired
    private ServletContext servletContext;

    @Autowired
    private Environment environment;

    @Test
    void shouldConfigureSessionTimeout() {

        assertEquals(
                30,
                servletContext.getSessionTimeout()
        );
    }

    @Test
    void shouldConfigureSessionCookieSecurity() {

        SessionCookieConfig cookieConfig =
                servletContext.getSessionCookieConfig();

        assertTrue(cookieConfig.isHttpOnly());
        assertFalse(cookieConfig.isSecure());

        assertEquals("/", cookieConfig.getPath());
        assertNull(cookieConfig.getDomain());
    }

    @Test
    void shouldConfigureSameSitePolicy() {

        assertEquals(
                "lax",
                environment.getProperty(
                        "server.servlet.session.cookie.same-site"
                )
        );
    }
}