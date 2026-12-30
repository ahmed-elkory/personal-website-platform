package com.myportfolio.message;

import com.myportfolio.common.exception.GlobalExceptionHandler;
import com.myportfolio.message.dto.AdminMessageResponse;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminMessageControllerTest {

    private MockMvc mockMvc;
    private ContactMessageService contactMessageService;

    @BeforeEach
    void setUp() {
        contactMessageService = mock(ContactMessageService.class);

        AdminMessageController controller =
                new AdminMessageController(contactMessageService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void getAllMessagesShouldReturnMessages() throws Exception {
        when(contactMessageService.getMessages(null))
                .thenReturn(List.of(createMessage(1L)));

        mockMvc.perform(get("/api/admin/messages"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].name").value("Alex Morgan"))
                .andExpect(jsonPath("$[0].email")
                        .value("alex@example.com"))
                .andExpect(jsonPath("$[0].status").value("UNREAD"));

        verify(contactMessageService).getMessages(null);
    }

    @Test
    void getMessagesShouldFilterByStatus() throws Exception {
        when(contactMessageService.getMessages(ContactMessageStatus.UNREAD))
                .thenReturn(List.of(createMessage(1L)));

        mockMvc.perform(get("/api/admin/messages")
                        .param("status", "UNREAD"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].status").value("UNREAD"));

        verify(contactMessageService)
                .getMessages(ContactMessageStatus.UNREAD);
    }

    @Test
    void getMessageByIdShouldReturnMessageDetails() throws Exception {
        when(contactMessageService.getMessage(1L))
                .thenReturn(createMessage(1L));

        mockMvc.perform(get("/api/admin/messages/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.subject")
                        .value("Project Discussion"))
                .andExpect(jsonPath("$.message")
                        .value("I would like to discuss a project."));

        verify(contactMessageService).getMessage(1L);
    }

    @Test
    void updateMessageStatusShouldReturnUpdatedMessage()
            throws Exception {

        AdminMessageResponse updatedMessage =
                new AdminMessageResponse(
                        1L,
                        "Alex Morgan",
                        "alex@example.com",
                        "Project Discussion",
                        "I would like to discuss a project.",
                        ContactMessageStatus.READ,
                        Instant.parse("2026-12-27T10:00:00Z"),
                        Instant.parse("2026-12-27T10:05:00Z")
                );

        when(contactMessageService.updateMessageStatus(
                eq(1L),
                eq(ContactMessageStatus.READ)
        )).thenReturn(updatedMessage);

        mockMvc.perform(patch("/api/admin/messages/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "status": "READ"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.status").value("READ"));

        verify(contactMessageService).updateMessageStatus(
                1L,
                ContactMessageStatus.READ
        );
    }

    @Test
    void getNonexistentMessageShouldReturnNotFound()
            throws Exception {

        when(contactMessageService.getMessage(999L))
                .thenThrow(new EntityNotFoundException(
                        "Contact message not found: 999"
                ));

        mockMvc.perform(get("/api/admin/messages/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"));

        verify(contactMessageService).getMessage(999L);
    }

    @Test
    void updateMessageWithInvalidStatusShouldReturnBadRequest()
            throws Exception {

        mockMvc.perform(patch("/api/admin/messages/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "status": "INVALID"
                                }
                                """))
                .andExpect(status().isBadRequest());

        verify(contactMessageService, never())
                .updateMessageStatus(any(), any());
    }

    @Test
    void getUnreadMessageCountShouldReturnCount() throws Exception {
        when(contactMessageService.getUnreadMessageCount())
                .thenReturn(3L);

        mockMvc.perform(get("/api/admin/messages/unread-count"))
                .andExpect(status().isOk())
                .andExpect(content().string("3"));

        verify(contactMessageService).getUnreadMessageCount();
    }

    @Test
    void deleteMessageShouldMoveMessageToTrash() throws Exception {
        AdminMessageResponse trashedMessage =
                new AdminMessageResponse(
                        1L,
                        "Alex Morgan",
                        "alex@example.com",
                        "Project Discussion",
                        "I would like to discuss a project.",
                        ContactMessageStatus.TRASHED,
                        Instant.parse("2026-12-27T10:00:00Z"),
                        Instant.parse("2026-12-27T10:05:00Z")
                );

        when(contactMessageService.trashMessage(1L))
                .thenReturn(trashedMessage);

        mockMvc.perform(delete("/api/admin/messages/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.status").value("TRASHED"));

        verify(contactMessageService).trashMessage(1L);
    }

    @Test
    void restoreMessageShouldReturnMessageAsRead() throws Exception {
        AdminMessageResponse restoredMessage =
                new AdminMessageResponse(
                        1L,
                        "Alex Morgan",
                        "alex@example.com",
                        "Project Discussion",
                        "I would like to discuss a project.",
                        ContactMessageStatus.READ,
                        Instant.parse("2026-12-27T10:00:00Z"),
                        Instant.parse("2026-12-27T10:05:00Z")
                );

        when(contactMessageService.restoreMessage(1L))
                .thenReturn(restoredMessage);

        mockMvc.perform(patch("/api/admin/messages/1/restore"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.status").value("READ"));

        verify(contactMessageService).restoreMessage(1L);
    }

    @Test
    void permanentlyDeleteMessageShouldReturnNoContent()
            throws Exception {

        mockMvc.perform(delete("/api/admin/messages/1/permanent"))
                .andExpect(status().isNoContent());

        verify(contactMessageService)
                .permanentlyDeleteMessage(1L);
    }

    @Test
    void permanentlyDeleteNonTrashedMessageShouldReturnConflict()
            throws Exception {

        doThrow(new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Only trashed messages can be processed."
        )).when(contactMessageService)
                .permanentlyDeleteMessage(1L);

        mockMvc.perform(delete("/api/admin/messages/1/permanent"))
                .andExpect(status().isConflict());

        verify(contactMessageService)
                .permanentlyDeleteMessage(1L);
    }

    private AdminMessageResponse createMessage(Long id) {
        Instant timestamp = Instant.parse("2026-12-27T10:00:00Z");

        return new AdminMessageResponse(
                id,
                "Alex Morgan",
                "alex@example.com",
                "Project Discussion",
                "I would like to discuss a project.",
                ContactMessageStatus.UNREAD,
                timestamp,
                timestamp
        );
    }
}