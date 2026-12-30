package com.myportfolio.contact;

import com.myportfolio.contact.dto.ContactUpdateRequest;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ContactServiceIntegrationTest {

    @Autowired
    private ContactService contactService;

    @Autowired
    private ContactRepository contactRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldRetrieveInitialContact() {

        Contact contact = contactService.getContact();

        assertThat(contact).isNotNull();
        assertThat(contact.getId()).isNotNull();
        assertThat(contact.getSingletonId()).isEqualTo((byte) 1);
        assertThat(contact.getEmail())
                .isEqualTo("contact-not-configured@example.invalid");
    }

    @Test
    void shouldUpdateContactDetails() {

        ContactUpdateRequest request = createValidRequest();

        Contact updated = contactService.updateContact(request);

        assertThat(updated.getEmail()).isEqualTo("alex@example.com");
        assertThat(updated.getLocation()).isEqualTo("Nouakchott");
        assertThat(updated.getGithubUrl())
                .isEqualTo("https://github.com/example");
        assertThat(updated.getLinkedinUrl())
                .isEqualTo("https://www.linkedin.com/in/example");
        assertThat(updated.getXUrl())
                .isEqualTo("https://x.com/example");
        assertThat(updated.getFormHeadlineEn())
                .isEqualTo("Let's work together");
        assertThat(updated.getFormHeadlineAr())
                .isEqualTo("لنعمل معاً");
        assertThat(updated.getFormHeadlineAccentEn())
                .isEqualTo("Together");
        assertThat(updated.getFormHeadlineAccentAr())
                .isEqualTo("معاً");
        assertThat(updated.getFormDescriptionEn())
                .isEqualTo("Have a project in mind? Contact me.");
        assertThat(updated.getFormDescriptionAr())
                .isEqualTo("هل لديك مشروع؟ تواصل معي.");
    }

    @Test
    void shouldPersistContactUpdates() {

        ContactUpdateRequest request = createValidRequest();

        Contact updated = contactService.updateContact(request);
        Long contactId = updated.getId();

        entityManager.flush();
        entityManager.clear();

        Contact persistedContact = contactRepository.findById(contactId)
                .orElseThrow();

        assertThat(persistedContact.getEmail())
                .isEqualTo("alex@example.com");
        assertThat(persistedContact.getLocation())
                .isEqualTo("Nouakchott");
        assertThat(persistedContact.getGithubUrl())
                .isEqualTo("https://github.com/example");
        assertThat(persistedContact.getFormHeadlineEn())
                .isEqualTo("Let's work together");
        assertThat(persistedContact.getFormHeadlineAr())
                .isEqualTo("لنعمل معاً");
        assertThat(persistedContact.getFormHeadlineAccentEn())
                .isEqualTo("Together");
        assertThat(persistedContact.getFormHeadlineAccentAr())
                .isEqualTo("معاً");
    }

    @Test
    void shouldTrimEmailWhitespace() {

        ContactUpdateRequest request = new ContactUpdateRequest(
                "  alex@example.com  ",
                null,
                null, null, null,
                null, null, null, null, null, null
        );

        Contact updated = contactService.updateContact(request);

        assertThat(updated.getEmail())
                .isEqualTo("alex@example.com");
    }

    @Test
    void shouldConvertBlankOptionalUrlsToNull() {

        ContactUpdateRequest request = new ContactUpdateRequest(
                "alex@example.com",
                null,
                " ",
                "",
                null,
                null, null, null, null, null, null
        );

        Contact updated = contactService.updateContact(request);

        assertThat(updated.getGithubUrl()).isNull();
        assertThat(updated.getLinkedinUrl()).isNull();
        assertThat(updated.getXUrl()).isNull();
    }

    @Test
    void shouldRejectInvalidUrl() {

        ContactUpdateRequest request = new ContactUpdateRequest(
                "alex@example.com",
                null,
                "not-a-valid-url",
                null, null,
                null, null, null, null, null, null
        );



        assertThatThrownBy(() -> contactService.updateContact(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("absolute HTTP or HTTPS");
    }

    @Test
    void shouldRejectUnsupportedUrlScheme() {

        ContactUpdateRequest request = new ContactUpdateRequest(
                "alex@example.com",
                null,
                "javascript:alert(1)",
                null, null,
                null, null, null, null, null, null
        );

        assertThatThrownBy(() -> contactService.updateContact(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("HTTP or HTTPS");
    }

    @Test
    void shouldThrowExceptionWhenContactDoesNotExist() {

        Contact contact = contactRepository.findBySingletonId((byte) 1)
                .orElseThrow();

        entityManager.remove(contact);
        entityManager.flush();

        assertThatThrownBy(() -> contactService.getContact())
                .isInstanceOf(EntityNotFoundException.class);
    }

    private ContactUpdateRequest createValidRequest() {
        return new ContactUpdateRequest(
                "alex@example.com",
                "Nouakchott",
                "https://github.com/example",
                "https://www.linkedin.com/in/example",
                "https://x.com/example",
                "Let's work together",
                "لنعمل معاً",
                "Together",
                "معاً",
                "Have a project in mind? Contact me.",
                "هل لديك مشروع؟ تواصل معي."
        );
    }
}
