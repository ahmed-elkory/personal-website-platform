package com.myportfolio.profile.dto;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class ProfileUpdateRequestValidationTest {

    private final Validator validator;

    ProfileUpdateRequestValidationTest() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        this.validator = factory.getValidator();
    }

    @Test
    void shouldRejectBlankRequiredFields() {

        ProfileUpdateRequest request = validRequest(
                " ",
                "",
                null,
                null
        );

        var violations = validator.validate(request);

        Set<String> invalidFields = violations.stream()
                .map(violation -> violation.getPropertyPath().toString())
                .collect(java.util.stream.Collectors.toSet());

        assertEquals(2, violations.size());
        assertTrue(invalidFields.contains("fullNameEn"));
        assertTrue(invalidFields.contains("headlineEn"));
    }

    @Test
    void shouldRejectFieldsExceedingMaximumLength() {

        ProfileUpdateRequest request = validRequest(
                "A".repeat(151),
                "Software Engineer",
                null,
                null
        );

        var violations = validator.validate(request);

        assertTrue(violations.stream()
                .anyMatch(violation ->
                        violation.getPropertyPath().toString()
                                .equals("fullNameEn")));
    }

    private ProfileUpdateRequest validRequest(
            String fullNameEn,
            String headlineEn,
            String fullNameAr,
            String headlineAr
    ) {
        return new ProfileUpdateRequest(
                fullNameEn,
                fullNameAr,
                null,
                null,
                headlineEn,
                headlineAr,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
        );
    }
}
