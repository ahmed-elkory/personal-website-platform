package com.myportfolio.project;

import com.myportfolio.project.dto.ProjectCreateUpdateRequest;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ProjectCreateUpdateRequestValidationTest {

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        validatorFactory.close();
    }

    @Test
    void shouldRejectBlankTitle() {
        ProjectCreateUpdateRequest request = createValidRequest(
                " ",
                "my-project",
                "Project description",
                ProjectStatus.COMPLETED,
                0,
                List.of("Java")
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("title")
                );
    }

    @Test
    void shouldRejectBlankSlug() {
        ProjectCreateUpdateRequest request = createValidRequest(
                "My Project",
                " ",
                "Project description",
                ProjectStatus.COMPLETED,
                0,
                List.of("Java")
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("slug")
                );
    }

    @Test
    void shouldRejectBlankDescription() {
        ProjectCreateUpdateRequest request = createValidRequest(
                "My Project",
                "my-project",
                " ",
                ProjectStatus.COMPLETED,
                0,
                List.of("Java")
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("description")
                );
    }

    @Test
    void shouldRejectMissingStatus() {
        ProjectCreateUpdateRequest request = createValidRequest(
                "My Project",
                "my-project",
                "Project description",
                null,
                0,
                List.of("Java")
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("status")
                );
    }

    @Test
    void shouldRejectNegativeDisplayOrder() {
        ProjectCreateUpdateRequest request = createValidRequest(
                "My Project",
                "my-project",
                "Project description",
                ProjectStatus.COMPLETED,
                -1,
                List.of("Java")
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("displayOrder")
                );
    }

    @Test
    void shouldRejectNullTechnologiesList() {
        ProjectCreateUpdateRequest request = createValidRequest(
                "My Project",
                "my-project",
                "Project description",
                ProjectStatus.COMPLETED,
                0,
                null
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("technologies")
                );
    }

    @Test
    void shouldRejectBlankTechnology() {
        ProjectCreateUpdateRequest request = createValidRequest(
                "My Project",
                "my-project",
                "Project description",
                ProjectStatus.COMPLETED,
                0,
                List.of("Java", " ")
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString()
                                .equals("technologies[1].<list element>")
                );
    }

    @Test
    void shouldRejectTechnologyExceedingMaximumLength() {
        String technology = "A".repeat(101);

        ProjectCreateUpdateRequest request = createValidRequest(
                "My Project",
                "my-project",
                "Project description",
                ProjectStatus.COMPLETED,
                0,
                List.of(technology)
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString()
                                .equals("technologies[0].<list element>")
                );
    }

    @Test
    void shouldRejectTitleExceedingMaximumLength() {
        ProjectCreateUpdateRequest request = createValidRequest(
                "A".repeat(201),
                "my-project",
                "Project description",
                ProjectStatus.COMPLETED,
                0,
                List.of("Java")
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("title")
                );
    }

    @Test
    void shouldRejectUrlExceedingMaximumLength() {
        ProjectCreateUpdateRequest request = new ProjectCreateUpdateRequest(
                "My Project",
                "مشروعي",
                "my-project",
                "Web Development",
                "تطوير الويب",
                "Project description",
                "وصف المشروع",
                null,
                null,
                null,
                null,
                "A".repeat(2049),
                null,
                null,
                ProjectStatus.COMPLETED,
                false,
                true,
                0,
                List.of("Java")
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString()
                                .equals("repositoryUrl")
                );
    }

    @Test
    void shouldAcceptValidBilingualProjectRequest() {
        ProjectCreateUpdateRequest request = createValidRequest(
                "My Project",
                "مشروعي",
                "Project description",
                ProjectStatus.COMPLETED,
                0,
                List.of("Java", "Spring Boot", "MySQL")
        );

        assertThat(validator.validate(request)).isEmpty();
    }

    private ProjectCreateUpdateRequest createValidRequest(
            String title,
            String slug,
            String description,
            ProjectStatus status,
            Integer displayOrder,
            List<String> technologies
    ) {
        return new ProjectCreateUpdateRequest(
                title,
                "مشروعي",
                slug,
                "Web Development",
                "تطوير الويب",
                description,
                "وصف المشروع",
                null,
                null,
                null,
                null,
                "https://github.com/example/project",
                "https://example.com",
                "https://example.com/image.png",
                status,
                false,
                true,
                displayOrder,
                technologies
        );
    }
}