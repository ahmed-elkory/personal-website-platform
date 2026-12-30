package com.myportfolio.experience;

import com.myportfolio.experience.dto.ExperienceCreateUpdateRequest;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ExperienceServiceIntegrationTest {

    @Autowired
    private ExperienceService experienceService;

    @Autowired
    private ExperienceRepository experienceRepository;

    @Autowired
    private EntityManager entityManager;

    // 1. Create an experience with technologies
    @Test
    void shouldCreateExperienceWithTechnologies() {

        ExperienceCreateUpdateRequest request = createRequest(
                "Software Engineer",
                "Mattel",
                false,
                "December 2023",
                List.of("Java", "Spring Boot", "MySQL"),
                1
        );

        Experience experience =
                experienceService.createExperience(request);

        assertNotNull(experience.getId());
        assertEquals("Software Engineer", experience.getTitleEn());
        assertEquals("Mattel", experience.getCompanyEn());
        assertEquals(3, experience.getTechnologies().size());

        assertEquals(
                List.of("Java", "Spring Boot", "MySQL"),
                experience.getTechnologies().stream()
                        .map(ExperienceTechnology::getTechnology)
                        .toList()
        );
    }

    // 2. Retrieve experiences in display order
    @Test
    void shouldRetrieveExperiencesInDisplayOrder() {

        Experience first = experienceService.createExperience(
                createRequest(
                        "First Experience",
                        "Company A",
                        false,
                        "2022",
                        List.of("Java"),
                        2
                )
        );

        Experience second = experienceService.createExperience(
                createRequest(
                        "Second Experience",
                        "Company B",
                        false,
                        "2023",
                        List.of("Spring Boot"),
                        1
                )
        );

        List<Experience> experiences =
                experienceService.getAllExperiences();

        int firstIndex = experiences.indexOf(first);
        int secondIndex = experiences.indexOf(second);

        assertTrue(firstIndex >= 0);
        assertTrue(secondIndex >= 0);
        assertTrue(secondIndex < firstIndex);
    }

    // 3. Retrieve one experience with its technologies
    @Test
    void shouldRetrieveExperienceWithTechnologies() {

        Experience created = experienceService.createExperience(
                createRequest(
                        "Backend Developer",
                        "SOMELEC",
                        false,
                        "2022",
                        List.of("Java", "Spring Boot"),
                        1
                )
        );

        Experience retrieved =
                experienceService.getExperienceById(created.getId());

        assertNotNull(retrieved);
        assertEquals(2, retrieved.getTechnologies().size());
    }

    // 4. Update experience details and synchronize technologies
    @Test
    void shouldUpdateExperienceAndSynchronizeTechnologies() {

        Experience created = experienceService.createExperience(
                createRequest(
                        "Junior Developer",
                        "Company A",
                        false,
                        "2022",
                        List.of("Java", "MySQL", "React"),
                        1
                )
        );

        ExperienceCreateUpdateRequest updateRequest = createRequest(
                "Software Engineer",
                "Company B",
                true,
                null,
                List.of("Java", "Spring Boot", "Docker"),
                2
        );

        Experience updated = experienceService.updateExperience(
                created.getId(),
                updateRequest
        );

        assertEquals("Software Engineer", updated.getTitleEn());
        assertEquals("Company B", updated.getCompanyEn());
        assertTrue(updated.isCurrent());
        assertNull(updated.getEndDate());

        assertEquals(3, updated.getTechnologies().size());

        assertTrue(hasTechnology(updated, "Java"));
        assertTrue(hasTechnology(updated, "Spring Boot"));
        assertTrue(hasTechnology(updated, "Docker"));

        assertFalse(hasTechnology(updated, "MySQL"));
        assertFalse(hasTechnology(updated, "React"));
    }

    // 5. Reject duplicate technologies
    @Test
    void shouldRejectDuplicateTechnologies() {

        ExperienceCreateUpdateRequest request = createRequest(
                "Backend Developer",
                "Company A",
                true,
                null,
                List.of("Java", "Spring Boot", "java"),
                1
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> experienceService.createExperience(request)
        );
    }

    // 6. Reject current experiences with an end date
    @Test
    void shouldRejectCurrentExperienceWithEndDate() {

        ExperienceCreateUpdateRequest request = createRequest(
                "Software Engineer",
                "Company A",
                true,
                "2024",
                List.of("Java"),
                1
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> experienceService.createExperience(request)
        );
    }

    // 7. Require an end date for completed experiences
    @Test
    void shouldRequireEndDateForCompletedExperience() {

        ExperienceCreateUpdateRequest request = createRequest(
                "Software Engineer",
                "Company A",
                false,
                "   ",
                List.of("Java"),
                1
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> experienceService.createExperience(request)
        );
    }

    // 8. Delete an experience and its technologies
    @Test
    void shouldDeleteExperienceAndItsTechnologies() {

        Experience created = experienceService.createExperience(
                createRequest(
                        "Backend Developer",
                        "Company A",
                        true,
                        null,
                        List.of("Java", "Spring Boot"),
                        1
                )
        );

        Long experienceId = created.getId();

        experienceService.deleteExperience(experienceId);

        entityManager.flush();
        entityManager.clear();

        assertFalse(experienceRepository.existsById(experienceId));

        Long remainingTechnologies = entityManager.createQuery(
                        """
                        SELECT COUNT(t)
                        FROM ExperienceTechnology t
                        WHERE t.experience.id = :experienceId
                        """,
                        Long.class
                )
                .setParameter("experienceId", experienceId)
                .getSingleResult();

        assertEquals(0L, remainingTechnologies);
    }

    // 9. Handle nonexistent experience IDs
    @Test
    void shouldThrowExceptionWhenExperienceDoesNotExist() {

        Long nonexistentId = -1L;

        assertThrows(
                EntityNotFoundException.class,
                () -> experienceService.getExperienceById(nonexistentId)
        );

        assertThrows(
                EntityNotFoundException.class,
                () -> experienceService.updateExperience(
                        nonexistentId,
                        createRequest(
                                "Developer",
                                "Company A",
                                true,
                                null,
                                List.of("Java"),
                                1
                        )
                )
        );

        assertThrows(
                EntityNotFoundException.class,
                () -> experienceService.deleteExperience(nonexistentId)
        );
    }

    // Helper method for creating valid requests
    private ExperienceCreateUpdateRequest createRequest(
            String titleEn,
            String companyEn,
            boolean current,
            String endDate,
            List<String> technologies,
            Integer displayOrder
    ) {

        return new ExperienceCreateUpdateRequest(
                titleEn,
                null,
                companyEn,
                null,
                null,
                "2022",
                endDate,
                current,
                "Worked on software development.",
                null,
                displayOrder,
                technologies
        );
    }

    // Helper method for checking technologies
    private boolean hasTechnology(
            Experience experience,
            String technologyName
    ) {

        return experience.getTechnologies().stream()
                .anyMatch(technology ->
                        technology.getTechnology().equals(technologyName)
                );
    }
}
