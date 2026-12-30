package com.myportfolio.message;

import com.myportfolio.message.dto.AdminMessageResponse;
import com.myportfolio.message.dto.MessageStatusUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.ResponseEntity;


import java.util.List;

@RestController
@RequestMapping("/api/admin/messages")
public class AdminMessageController {

    private final ContactMessageService contactMessageService;

    public AdminMessageController(
            ContactMessageService contactMessageService
    ) {
        this.contactMessageService = contactMessageService;
    }

    @GetMapping
    public List<AdminMessageResponse> getMessages(
            @RequestParam(required = false) ContactMessageStatus status
    ) {
        return contactMessageService.getMessages(status);
    }

    @GetMapping("/{id}")
    public AdminMessageResponse getMessage(
            @PathVariable Long id
    ) {
        return contactMessageService.getMessage(id);
    }

    @PatchMapping("/{id}/status")
    public AdminMessageResponse updateMessageStatus(
            @PathVariable Long id,
            @Valid @RequestBody MessageStatusUpdateRequest request
    ) {
        return contactMessageService.updateMessageStatus(
                id,
                request.status()
        );
    }

    @GetMapping("/unread-count")
    public long getUnreadMessageCount() {
        return contactMessageService.getUnreadMessageCount();
    }

    @DeleteMapping("/{id}")
    public AdminMessageResponse trashMessage(
            @PathVariable Long id
    ) {
        return contactMessageService.trashMessage(id);
    }

    @PatchMapping("/{id}/restore")
    public AdminMessageResponse restoreMessage(
            @PathVariable Long id
    ) {
        return contactMessageService.restoreMessage(id);
    }

    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<Void> permanentlyDeleteMessage(
            @PathVariable Long id
    ) {
        contactMessageService.permanentlyDeleteMessage(id);

        return ResponseEntity.noContent().build();
    }
}