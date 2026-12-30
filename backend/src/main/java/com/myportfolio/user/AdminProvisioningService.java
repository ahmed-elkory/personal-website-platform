package com.myportfolio.user;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;

@Service
public class AdminProvisioningService {

    private static final int MIN_PASSWORD_LENGTH = 12;
    private static final int MAX_BCRYPT_PASSWORD_BYTES = 72;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final Validator validator;

    public AdminProvisioningService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            Validator validator
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.validator = validator;
    }

    public boolean isAdminProvisioned() {
        return userRepository.existsByRole(UserRole.ADMIN);
    }

    @Transactional
    public void provisionAdmin(String email, String rawPassword) {

        String normalizedEmail = normalizeEmail(email);

        validateEmail(normalizedEmail);
        validatePassword(rawPassword);

        if (userRepository.existsByRole(UserRole.ADMIN)) {
            throw new IllegalStateException(
                    "An administrator account already exists."
            );
        }

        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new IllegalArgumentException(
                    "An account with this email already exists."
            );
        }

        String passwordHash = passwordEncoder.encode(rawPassword);

        User admin = new User(
                normalizedEmail,
                passwordHash,
                UserRole.ADMIN
        );

        userRepository.saveAndFlush(admin);
    }


    @Transactional
    public void resetAdminPassword(String email, String rawPassword) {

        String normalizedEmail = normalizeEmail(email);

        validateEmail(normalizedEmail);
        validatePassword(rawPassword);

        User admin = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "No account exists with this email."
                ));

        if (admin.getRole() != UserRole.ADMIN) {
            throw new IllegalArgumentException(
                    "The specified account is not an administrator."
            );
        }

        String passwordHash = passwordEncoder.encode(rawPassword);

        admin.setPasswordHash(passwordHash);
    }

    private String normalizeEmail(String email) {

        if (email == null) {
            return null;
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }

    private void validateEmail(String email) {

        AdminEmailValidation validation =
                new AdminEmailValidation(email);

        Set<ConstraintViolation<AdminEmailValidation>> violations =
                validator.validate(validation);

        if (!violations.isEmpty()) {
            throw new ConstraintViolationException(violations);
        }
    }

    private void validatePassword(String rawPassword) {

        if (rawPassword == null || rawPassword.isBlank()) {
            throw new IllegalArgumentException(
                    "Password must not be blank."
            );
        }

        int passwordLength =
                rawPassword.codePointCount(0, rawPassword.length());

        if (passwordLength < MIN_PASSWORD_LENGTH) {
            throw new IllegalArgumentException(
                    "Password must contain at least 12 characters."
            );
        }

        int passwordBytes = rawPassword.getBytes(
                StandardCharsets.UTF_8
        ).length;

        if (passwordBytes > MAX_BCRYPT_PASSWORD_BYTES) {
            throw new IllegalArgumentException(
                    "Password must not exceed 72 UTF-8 bytes."
            );
        }
    }
}