package com.myportfolio.message;

import com.myportfolio.message.dto.AdminMessageResponse;
import com.myportfolio.message.dto.MessageSubmissionRequest;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ContactMessageService {

    private final ContactMessageRepository contactMessageRepository;

    public ContactMessageService(
            ContactMessageRepository contactMessageRepository
    ) {
        this.contactMessageRepository = contactMessageRepository;
    }

    @Transactional
    public void submitMessage(MessageSubmissionRequest request) {

        ContactMessage contactMessage = new ContactMessage(
                request.name().trim(),
                request.email().trim(),
                request.subject().trim(),
                request.message().trim()
        );

        contactMessageRepository.save(contactMessage);
    }

    @Transactional(readOnly = true)
    public List<AdminMessageResponse> getMessages(
            ContactMessageStatus status
    ) {
        List<ContactMessage> messages = status == null
                ? contactMessageRepository.findAllByOrderByCreatedAtDesc()
                : contactMessageRepository
                .findAllByStatusOrderByCreatedAtDesc(status);

        return messages.stream()
                .map(this::toAdminResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminMessageResponse getMessage(Long id) {
        ContactMessage message = findMessage(id);

        return toAdminResponse(message);
    }

    @Transactional
    public AdminMessageResponse updateMessageStatus(
            Long id,
            ContactMessageStatus status
    ) {
        ContactMessage message = findMessage(id);

        message.updateStatus(status);

        return toAdminResponse(message);
    }

    @Transactional(readOnly = true)
    public long getUnreadMessageCount() {
        return contactMessageRepository.countByStatus(
                ContactMessageStatus.UNREAD
        );
    }

    @Transactional
    public AdminMessageResponse trashMessage(Long id) {
        ContactMessage message = findMessage(id);

        message.updateStatus(ContactMessageStatus.TRASHED);

        return toAdminResponse(message);
    }

    @Transactional
    public AdminMessageResponse restoreMessage(Long id) {
        ContactMessage message = findMessage(id);

        if (message.getStatus() != ContactMessageStatus.TRASHED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only trashed messages can be processed."
            );
        }

        message.updateStatus(ContactMessageStatus.READ);

        return toAdminResponse(message);
    }

    @Transactional
    public void permanentlyDeleteMessage(Long id) {
        ContactMessage message = findMessage(id);

        if (message.getStatus() != ContactMessageStatus.TRASHED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only trashed messages can be processed."
            );
        }

        contactMessageRepository.delete(message);
    }

    private ContactMessage findMessage(Long id) {
        return contactMessageRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Contact message not found: " + id
                        )
                );
    }

    private AdminMessageResponse toAdminResponse(
            ContactMessage message
    ) {
        return new AdminMessageResponse(
                message.getId(),
                message.getName(),
                message.getEmail(),
                message.getSubject(),
                message.getMessage(),
                message.getStatus(),
                message.getCreatedAt(),
                message.getUpdatedAt()
        );
    }
}