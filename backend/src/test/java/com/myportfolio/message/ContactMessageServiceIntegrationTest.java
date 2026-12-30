package com.myportfolio.message;

import com.myportfolio.message.dto.MessageSubmissionRequest;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;



import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import com.myportfolio.message.dto.AdminMessageResponse;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ContactMessageServiceIntegrationTest {

    @Autowired
    private ContactMessageService contactMessageService;

    @Autowired
    private ContactMessageRepository contactMessageRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldPersistContactMessage() {

        MessageSubmissionRequest request =
                createValidRequest();

        contactMessageService.submitMessage(request);

        ContactMessage savedMessage =
                contactMessageRepository.findAll()
                        .stream()
                        .findFirst()
                        .orElseThrow();

        assertThat(savedMessage.getId()).isNotNull();
        assertThat(savedMessage.getName()).isEqualTo("Alex Morgan");
        assertThat(savedMessage.getEmail())
                .isEqualTo("alex@example.com");
        assertThat(savedMessage.getSubject())
                .isEqualTo("Project Discussion");
        assertThat(savedMessage.getMessage())
                .isEqualTo("I would like to discuss a project.");
        assertThat(savedMessage.getStatus())
                .isEqualTo(ContactMessageStatus.UNREAD);
    }

    @Test
    void shouldPersistMessageAndPopulateAuditTimestamps() {

        contactMessageService.submitMessage(createValidRequest());

        ContactMessage savedMessage =
                contactMessageRepository.findAll()
                        .stream()
                        .findFirst()
                        .orElseThrow();

        assertThat(savedMessage.getCreatedAt()).isNotNull();
        assertThat(savedMessage.getUpdatedAt()).isNotNull();
    }

    @Test
    void shouldTrimSurroundingWhitespace() {

        MessageSubmissionRequest request =
                new MessageSubmissionRequest(
                        "  Alex Morgan  ",
                        "  alex@example.com  ",
                        "  Project Discussion  ",
                        "  I would like to discuss a project.  "
                );

        contactMessageService.submitMessage(request);

        ContactMessage savedMessage =
                contactMessageRepository.findAll()
                        .stream()
                        .findFirst()
                        .orElseThrow();

        assertThat(savedMessage.getName()).isEqualTo("Alex Morgan");
        assertThat(savedMessage.getEmail())
                .isEqualTo("alex@example.com");
        assertThat(savedMessage.getSubject())
                .isEqualTo("Project Discussion");
        assertThat(savedMessage.getMessage())
                .isEqualTo("I would like to discuss a project.");
    }

    @Test
    void shouldPersistMessageAfterDatabaseFlushAndClear() {

        contactMessageService.submitMessage(createValidRequest());

        ContactMessage savedMessage =
                contactMessageRepository.findAll()
                        .stream()
                        .findFirst()
                        .orElseThrow();

        Long messageId = savedMessage.getId();

        entityManager.flush();
        entityManager.clear();

        ContactMessage persistedMessage =
                contactMessageRepository.findById(messageId)
                        .orElseThrow();

        assertThat(persistedMessage.getName()).isEqualTo("Alex Morgan");
        assertThat(persistedMessage.getEmail())
                .isEqualTo("alex@example.com");
        assertThat(persistedMessage.getStatus())
                .isEqualTo(ContactMessageStatus.UNREAD);
    }

    @Test
    void shouldReturnMessagesNewestFirst() {
        contactMessageService.submitMessage(createRequest("First"));
        contactMessageService.submitMessage(createRequest("Second"));
        contactMessageService.submitMessage(createRequest("Third"));

        List<AdminMessageResponse> messages =
                contactMessageService.getMessages(null);

        assertThat(messages)
                .extracting(AdminMessageResponse::name)
                .containsExactly("Third", "Second", "First");
    }

    @Test
    void shouldFilterMessagesByStatus() {
        contactMessageService.submitMessage(createValidRequest());
        contactMessageService.submitMessage(createRequest("Second"));

        List<AdminMessageResponse> messages =
                contactMessageService.getMessages(ContactMessageStatus.UNREAD);

        assertThat(messages).hasSize(2);
        assertThat(messages)
                .allMatch(message ->
                        message.status() == ContactMessageStatus.UNREAD);
    }

    @Test
    void shouldUpdateAndPersistMessageStatus() {
        contactMessageService.submitMessage(createValidRequest());

        ContactMessage savedMessage =
                contactMessageRepository.findAll().getFirst();

        Long messageId = savedMessage.getId();

        contactMessageService.updateMessageStatus(
                messageId,
                ContactMessageStatus.READ
        );

        entityManager.flush();
        entityManager.clear();

        ContactMessage persistedMessage =
                contactMessageRepository.findById(messageId).orElseThrow();

        assertThat(persistedMessage.getStatus())
                .isEqualTo(ContactMessageStatus.READ);
    }

    @Test
    void shouldArchiveAndRestoreMessage() {
        contactMessageService.submitMessage(createValidRequest());

        Long messageId = contactMessageRepository.findAll()
                .getFirst()
                .getId();

        contactMessageService.updateMessageStatus(
                messageId,
                ContactMessageStatus.ARCHIVED
        );

        assertThat(contactMessageService.getMessages(
                ContactMessageStatus.ARCHIVED
        )).hasSize(1);

        contactMessageService.updateMessageStatus(
                messageId,
                ContactMessageStatus.UNREAD
        );

        assertThat(contactMessageService.getMessages(
                ContactMessageStatus.ARCHIVED
        )).isEmpty();

        assertThat(contactMessageService.getMessages(
                ContactMessageStatus.UNREAD
        )).hasSize(1);
    }

    @Test
    void shouldThrowWhenMessageDoesNotExist() {
        assertThatThrownBy(() ->
                contactMessageService.getMessage(999999L)
        ).isInstanceOf(jakarta.persistence.EntityNotFoundException.class);
    }

    @Test
    void shouldReturnUnreadMessageCount() {
        long initialCount = contactMessageService.getUnreadMessageCount();

        contactMessageService.submitMessage(createValidRequest());
        contactMessageService.submitMessage(createRequest("Second"));

        assertThat(contactMessageService.getUnreadMessageCount())
                .isEqualTo(initialCount + 2);
    }

    @Test
    void shouldMoveMessageToTrash() {
        contactMessageService.submitMessage(createValidRequest());

        Long messageId = contactMessageRepository.findAll()
                .getFirst()
                .getId();

        AdminMessageResponse trashed =
                contactMessageService.trashMessage(messageId);

        assertThat(trashed.status())
                .isEqualTo(ContactMessageStatus.TRASHED);

        assertThat(contactMessageService.getUnreadMessageCount())
                .isZero();

        assertThat(contactMessageService.getMessages(
                ContactMessageStatus.TRASHED
        )).hasSize(1);
    }

    @Test
    void shouldRestoreTrashedMessageAsRead() {
        contactMessageService.submitMessage(createValidRequest());

        Long messageId = contactMessageRepository.findAll()
                .getFirst()
                .getId();

        contactMessageService.trashMessage(messageId);

        AdminMessageResponse restored =
                contactMessageService.restoreMessage(messageId);

        assertThat(restored.status())
                .isEqualTo(ContactMessageStatus.READ);

        assertThat(contactMessageService.getMessages(
                ContactMessageStatus.TRASHED
        )).isEmpty();

        assertThat(contactMessageService.getMessages(
                ContactMessageStatus.READ
        )).hasSize(1);
    }

    @Test
    void shouldRejectPermanentDeletionOfNonTrashedMessage() {
        contactMessageService.submitMessage(createValidRequest());

        Long messageId = contactMessageRepository.findAll()
                .getFirst()
                .getId();

        assertThatThrownBy(() ->
                contactMessageService.permanentlyDeleteMessage(messageId)
        )
                .isInstanceOf(
                        org.springframework.web.server.ResponseStatusException.class
                )
                .hasMessageContaining("Only trashed messages");

        assertThat(contactMessageRepository.findById(messageId))
                .isPresent();
    }

    @Test
    void shouldPermanentlyDeleteTrashedMessage() {
        contactMessageService.submitMessage(createValidRequest());

        Long messageId = contactMessageRepository.findAll()
                .getFirst()
                .getId();

        contactMessageService.trashMessage(messageId);
        contactMessageService.permanentlyDeleteMessage(messageId);

        assertThat(contactMessageRepository.findById(messageId))
                .isEmpty();
    }

    private MessageSubmissionRequest createRequest(String name) {
        return new MessageSubmissionRequest(
                name,
                name.toLowerCase() + "@example.com",
                "Test Subject",
                "Test message."
        );
    }

    private MessageSubmissionRequest createValidRequest() {
        return new MessageSubmissionRequest(
                "Alex Morgan",
                "alex@example.com",
                "Project Discussion",
                "I would like to discuss a project."
        );
    }
}