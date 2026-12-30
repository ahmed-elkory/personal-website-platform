package com.myportfolio.user;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DatabaseUserDetailsServiceTest {

    @Mock
    private UserRepository userRepository;

    private DatabaseUserDetailsService userDetailsService;

    @BeforeEach
    void setUp() {
        userDetailsService =
                new DatabaseUserDetailsService(userRepository);
    }

    @Test
    void shouldLoadExistingAdminSuccessfully() {

        User admin = new User(
                "admin@example.com",
                "bcrypt-hash",
                UserRole.ADMIN
        );

        when(userRepository.findByEmail("admin@example.com"))
                .thenReturn(Optional.of(admin));

        UserDetails userDetails =
                userDetailsService.loadUserByUsername(
                        "admin@example.com"
                );

        assertEquals("admin@example.com", userDetails.getUsername());
        assertEquals("bcrypt-hash", userDetails.getPassword());
        assertTrue(userDetails.isEnabled());
        assertTrue(userDetails.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN")
                ));

        verify(userRepository).findByEmail("admin@example.com");
    }

    @Test
    void shouldNormalizeEmailBeforeDatabaseLookup() {

        User admin = new User(
                "admin@example.com",
                "bcrypt-hash",
                UserRole.ADMIN
        );

        when(userRepository.findByEmail("admin@example.com"))
                .thenReturn(Optional.of(admin));

        userDetailsService.loadUserByUsername(
                "  ADMIN@EXAMPLE.COM  "
        );

        verify(userRepository).findByEmail("admin@example.com");
    }

    @Test
    void shouldRejectUnknownUser() {

        when(userRepository.findByEmail("unknown@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(
                UsernameNotFoundException.class,
                () -> userDetailsService.loadUserByUsername(
                        "unknown@example.com"
                )
        );
    }

    @Test
    void shouldReturnDisabledUserWhenAccountIsDisabled() {

        User admin = new User(
                "admin@example.com",
                "bcrypt-hash",
                UserRole.ADMIN
        );

        admin.setEnabled(false);

        when(userRepository.findByEmail("admin@example.com"))
                .thenReturn(Optional.of(admin));

        UserDetails userDetails =
                userDetailsService.loadUserByUsername(
                        "admin@example.com"
                );

        assertFalse(userDetails.isEnabled());
    }

    @Test
    void shouldRejectNullEmail() {

        assertThrows(
                UsernameNotFoundException.class,
                () -> userDetailsService.loadUserByUsername(null)
        );

        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldRejectBlankEmail() {

        assertThrows(
                UsernameNotFoundException.class,
                () -> userDetailsService.loadUserByUsername("   ")
        );

        verifyNoInteractions(userRepository);
    }
}