package com.myportfolio.user;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.context.ActiveProfiles;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AdminProvisioningDatabaseIntegrationTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    void shouldPreventCreatingMoreThanOneAdminAtDatabaseLevel() {

        // Arrange
        // Remove existing users inside this test transaction.
        // @Transactional rolls this change back after the test.
        userRepository.deleteAll();
        userRepository.flush();

        String uniqueEmail = "admin-" + UUID.randomUUID()
                + "@example.com";

        User firstAdmin = new User(
                uniqueEmail,
                "first-password-hash",
                UserRole.ADMIN
        );

        User secondAdmin = new User(
                "second-" + UUID.randomUUID() + "@example.com",
                "second-password-hash",
                UserRole.ADMIN
        );

        // Act: first administrator should be accepted.
        User savedAdmin = userRepository.saveAndFlush(firstAdmin);

        // Assert: first administrator exists.
        assertThat(savedAdmin.getId()).isNotNull();
        assertThat(userRepository.count()).isEqualTo(1);

        // Act & Assert: database must reject the second administrator.
        assertThatThrownBy(
                () -> userRepository.saveAndFlush(secondAdmin)
        ).isInstanceOf(DataIntegrityViolationException.class);
    }
}