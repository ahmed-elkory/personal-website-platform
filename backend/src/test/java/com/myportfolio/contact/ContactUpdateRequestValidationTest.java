package com.myportfolio.contact;

import com.myportfolio.contact.dto.ContactUpdateRequest;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ContactUpdateRequestValidationTest {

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
    void shouldRejectBlankEmail() {
        ContactUpdateRequest request = createValidRequest(" ");

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("email")
                );
    }

    @Test
    void shouldRejectInvalidEmail() {
        ContactUpdateRequest request = createValidRequest("invalid-email");

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("email")
                );
    }

    @Test
    void shouldRejectEmailExceedingMaximumLength() {
        ContactUpdateRequest request =
                createValidRequest("a".repeat(245) + "@example.com");

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("email")
                );
    }

    @Test
    void shouldRejectLocationExceedingMaximumLength() {
        ContactUpdateRequest request = new ContactUpdateRequest(
                "contact@example.com",
                "A".repeat(201),
                null, null, null,
                null, null, null, null, null, null
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("location")
                );
    }

    @Test
    void shouldRejectSocialUrlExceedingMaximumLength() {
        ContactUpdateRequest request = new ContactUpdateRequest(
                "contact@example.com",
                null,
                "A".repeat(2049),
                null, null,
                null, null, null, null, null, null
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("githubUrl")
                );
    }

    @Test
    void shouldRejectHeadlineExceedingMaximumLength() {
        ContactUpdateRequest request = new ContactUpdateRequest(
                "contact@example.com",
                null,
                null, null, null,
                "A".repeat(201),
                null,
                null,
                null,
                null, null
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString().equals("formHeadlineEn")
                );
    }


    @Test
    void shouldRejectEnglishHeadlineAccentExceedingMaximumLength() {
        ContactUpdateRequest request = new ContactUpdateRequest(
                "contact@example.com",
                null,
                null, null, null,
                null, null,
                "A".repeat(201),
                null,
                null, null
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString()
                                .equals("formHeadlineAccentEn")
                );
    }

    @Test
    void shouldRejectArabicHeadlineAccentExceedingMaximumLength() {
        ContactUpdateRequest request = new ContactUpdateRequest(
                "contact@example.com",
                null,
                null, null, null,
                null, null,
                null,
                "أ".repeat(201),
                null, null
        );

        assertThat(validator.validate(request))
                .anyMatch(violation ->
                        violation.getPropertyPath().toString()
                                .equals("formHeadlineAccentAr")
                );
    }

    @Test
    void shouldAcceptValidContactRequest() {
        ContactUpdateRequest request = createValidRequest("contact@example.com");

        assertThat(validator.validate(request)).isEmpty();
    }

    private ContactUpdateRequest createValidRequest(String email) {
        return new ContactUpdateRequest(
                email,
                "Nouakchott",
                "https://github.com/example",
                "https://linkedin.com/in/example",
                "https://x.com/example",
                "Contact me",
                "تواصل معي",
                "Together",
                "معاً",
                "Send me a message.",
                "أرسل لي رسالة."
        );
    }
}