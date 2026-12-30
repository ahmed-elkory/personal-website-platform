package com.myportfolio.experience.dto;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class ExperienceCreateUpdateRequestValidationTest {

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
    void shouldRejectBlankEnglishTitle() {
        var request = createValidRequest(
                " ",
                "Company",
                "2022",
                1,
                List.of("Java")
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectBlankCompanyName() {
        var request = createValidRequest(
                "Developer",
                " ",
                "2022",
                1,
                List.of("Java")
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectBlankStartDate() {
        var request = createValidRequest(
                "Developer",
                "Company",
                " ",
                1,
                List.of("Java")
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectNegativeDisplayOrder() {
        var request = createValidRequest(
                "Developer",
                "Company",
                "2022",
                -1,
                List.of("Java")
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectNullTechnologyList() {
        var request = createValidRequest(
                "Developer",
                "Company",
                "2022",
                1,
                null
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectBlankTechnologyName() {
        var request = createValidRequest(
                "Developer",
                "Company",
                "2022",
                1,
                List.of("Java", " ")
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldRejectTechnologyNameExceeding100Characters() {
        var request = createValidRequest(
                "Developer",
                "Company",
                "2022",
                1,
                List.of("A".repeat(101))
        );

        assertFalse(validator.validate(request).isEmpty());
    }

    @Test
    void shouldAcceptValidRequest() {
        var request = createValidRequest(
                "Software Engineer",
                "Mattel",
                "2022",
                1,
                List.of("Java", "Spring Boot", "MySQL")
        );

        assertTrue(validator.validate(request).isEmpty());
    }

    private ExperienceCreateUpdateRequest createValidRequest(
            String titleEn,
            String companyEn,
            String startDate,
            Integer displayOrder,
            List<String> technologies
    ) {
        return new ExperienceCreateUpdateRequest(
                titleEn,
                null,
                companyEn,
                null,
                null,
                startDate,
                null,
                true,
                "Software development.",
                null,
                displayOrder,
                technologies
        );
    }
}
