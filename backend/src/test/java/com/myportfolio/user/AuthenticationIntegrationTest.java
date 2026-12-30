package com.myportfolio.user;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AuthenticationIntegrationTest {

    private static final String ADMIN_EMAIL = "admin-test@example.com";
    private static final String CORRECT_PASSWORD = "StrongPassword123";

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setUp() {

        // Clean existing users inside the test transaction.
        userRepository.deleteAll();
        userRepository.flush();

        // Create a test administrator.
        User admin = new User(
                ADMIN_EMAIL,
                passwordEncoder.encode(CORRECT_PASSWORD),
                UserRole.ADMIN
        );

        userRepository.saveAndFlush(admin);
    }

    @Test
    void shouldAuthenticateAdminWithCorrectCredentials() {

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                ADMIN_EMAIL,
                                CORRECT_PASSWORD
                        )
                );

        assertTrue(authentication.isAuthenticated());
        assertEquals(ADMIN_EMAIL, authentication.getName());
    }

    @Test
    void shouldRejectIncorrectPassword() {

        assertThrows(
                BadCredentialsException.class,
                () -> authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                ADMIN_EMAIL,
                                "WrongPassword123"
                        )
                )
        );
    }

    @Test
    void shouldRejectUnknownUser() {

        assertThrows(
                BadCredentialsException.class,
                () -> authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                "unknown@example.com",
                                CORRECT_PASSWORD
                        )
                )
        );
    }

    @Test
    void shouldRejectDisabledAdmin() {

        User admin = userRepository.findByEmail(ADMIN_EMAIL)
                .orElseThrow();

        admin.setEnabled(false);

        userRepository.flush();

        assertThrows(
                DisabledException.class,
                () -> authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                ADMIN_EMAIL,
                                CORRECT_PASSWORD
                        )
                )
        );
    }

    @Test
    void shouldAssignAdminAuthorityAfterAuthentication() {

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                ADMIN_EMAIL,
                                CORRECT_PASSWORD
                        )
                );

        assertTrue(
                authentication.getAuthorities().stream()
                        .anyMatch(authority ->
                                authority.getAuthority().equals("ROLE_ADMIN")
                        )
        );
    }
}
