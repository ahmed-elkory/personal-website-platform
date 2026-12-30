package com.myportfolio.user;

import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminProvisioningServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    private AdminProvisioningService service;

    @BeforeEach
    void setUp() {
        if (validatorFactory == null) {
            validatorFactory = Validation.buildDefaultValidatorFactory();
            validator = validatorFactory.getValidator();
        }

        service = new AdminProvisioningService(
                userRepository,
                passwordEncoder,
                validator
        );
    }

    @AfterAll
    static void tearDown() {
        if (validatorFactory != null) {
            validatorFactory.close();
        }
    }

    @Test
    void shouldProvisionAdminWithNormalizedEmailAndEncodedPassword() {

        when(userRepository.existsByRole(UserRole.ADMIN))
                .thenReturn(false);

        when(userRepository.findByEmail("admin@example.com"))
                .thenReturn(Optional.empty());

        when(passwordEncoder.encode("StrongPassword123"))
                .thenReturn("bcrypt-hash");

        service.provisionAdmin(
                "  ADMIN@EXAMPLE.COM  ",
                "StrongPassword123"
        );

        ArgumentCaptor<User> userCaptor =
                ArgumentCaptor.forClass(User.class);

        verify(userRepository).saveAndFlush(userCaptor.capture());

        User savedUser = userCaptor.getValue();

        assertEquals("admin@example.com", savedUser.getEmail());
        assertEquals("bcrypt-hash", savedUser.getPasswordHash());
        assertEquals(UserRole.ADMIN, savedUser.getRole());
        assertTrue(savedUser.isEnabled());

        verify(passwordEncoder).encode("StrongPassword123");
    }

    @Test
    void shouldRejectProvisioningWhenAdminAlreadyExists() {

        when(userRepository.existsByRole(UserRole.ADMIN))
                .thenReturn(true);

        assertThrows(
                IllegalStateException.class,
                () -> service.provisionAdmin(
                        "admin@example.com",
                        "StrongPassword123"
                )
        );

        verify(userRepository, never()).saveAndFlush(any());
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void shouldRejectDuplicateEmail() {

        User existingUser = new User(
                "admin@example.com",
                "existing-hash",
                UserRole.ADMIN
        );

        when(userRepository.existsByRole(UserRole.ADMIN))
                .thenReturn(false);

        when(userRepository.findByEmail("admin@example.com"))
                .thenReturn(Optional.of(existingUser));

        assertThrows(
                IllegalArgumentException.class,
                () -> service.provisionAdmin(
                        "admin@example.com",
                        "StrongPassword123"
                )
        );

        verify(userRepository, never()).saveAndFlush(any());
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void shouldRejectInvalidEmail() {

        assertThrows(
                ConstraintViolationException.class,
                () -> service.provisionAdmin(
                        "invalid-email",
                        "StrongPassword123"
                )
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void shouldRejectBlankPassword() {

        assertThrows(
                IllegalArgumentException.class,
                () -> service.provisionAdmin(
                        "admin@example.com",
                        " "
                )
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void shouldRejectPasswordShorterThanTwelveCharacters() {

        assertThrows(
                IllegalArgumentException.class,
                () -> service.provisionAdmin(
                        "admin@example.com",
                        "Short123"
                )
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void shouldRejectPasswordExceedingBcryptByteLimit() {

        String longPassword = "A".repeat(73);

        assertThrows(
                IllegalArgumentException.class,
                () -> service.provisionAdmin(
                        "admin@example.com",
                        longPassword
                )
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(passwordEncoder);
    }


    @Test
    void shouldResetAdminPasswordWithNormalizedEmailAndEncodedPassword() {

        User admin = new User(
                "admin@example.com",
                "old-hash",
                UserRole.ADMIN
        );

        when(userRepository.findByEmail("admin@example.com"))
                .thenReturn(Optional.of(admin));

        when(passwordEncoder.encode("NewStrongPassword123"))
                .thenReturn("new-bcrypt-hash");

        service.resetAdminPassword(
                "  ADMIN@EXAMPLE.COM  ",
                "NewStrongPassword123"
        );

        assertEquals("new-bcrypt-hash", admin.getPasswordHash());
        assertEquals("admin@example.com", admin.getEmail());
        assertEquals(UserRole.ADMIN, admin.getRole());
        assertTrue(admin.isEnabled());

        verify(passwordEncoder).encode("NewStrongPassword123");
    }

    @Test
    void shouldRejectPasswordResetWhenAccountDoesNotExist() {

        when(userRepository.findByEmail("admin@example.com"))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> service.resetAdminPassword(
                        "admin@example.com",
                        "NewStrongPassword123"
                )
        );

        verifyNoInteractions(passwordEncoder);
    }



    @Test
    void shouldRejectPasswordResetWithInvalidEmail() {

        assertThrows(
                ConstraintViolationException.class,
                () -> service.resetAdminPassword(
                        "invalid-email",
                        "NewStrongPassword123"
                )
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void shouldRejectPasswordResetWithShortPassword() {

        assertThrows(
                IllegalArgumentException.class,
                () -> service.resetAdminPassword(
                        "admin@example.com",
                        "Short123"
                )
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void shouldRejectPasswordResetWithPasswordExceedingBcryptByteLimit() {

        String longPassword = "A".repeat(73);

        assertThrows(
                IllegalArgumentException.class,
                () -> service.resetAdminPassword(
                        "admin@example.com",
                        longPassword
                )
        );

        verifyNoInteractions(userRepository);
        verifyNoInteractions(passwordEncoder);
    }

}