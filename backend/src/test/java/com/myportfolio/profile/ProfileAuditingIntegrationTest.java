package com.myportfolio.profile;

import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ProfileAuditingIntegrationTest {

    @Autowired
    private ProfileRepository profileRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldManageAuditTimestamps() throws InterruptedException {

        // Arrange: retrieve the existing singleton profile
        Profile profile = profileRepository.findBySingletonId((byte) 1)
                .orElseThrow();

        Instant initialCreatedAt = profile.getCreatedAt();
        Instant initialUpdatedAt = profile.getUpdatedAt();

        assertNotNull(initialCreatedAt);
        assertNotNull(initialUpdatedAt);

        // Allow MySQL timestamp precision to advance
        Thread.sleep(1100);

        // Update
        profile.setHeadlineEn("Updated headline");

        entityManager.flush();
        entityManager.refresh(profile);

        // Verify createdAt remains unchanged
        assertEquals(initialCreatedAt, profile.getCreatedAt());

        // Verify updatedAt changes
        assertTrue(profile.getUpdatedAt().isAfter(initialUpdatedAt));
    }
}