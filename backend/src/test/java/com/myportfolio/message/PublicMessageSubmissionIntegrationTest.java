package com.myportfolio.message;


import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class PublicMessageSubmissionIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ContactMessageRepository contactMessageRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void shouldSubmitAndPersistMessageThroughPublicApi() throws Exception {

        long initialCount = contactMessageRepository.count();

        mockMvc.perform(post("/api/public/messages")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "name": "Alex Morgan",
                                    "email": "http-integration@example.com",
                                    "subject": "HTTP Integration Test",
                                    "message": "Testing the complete message submission flow."
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message")
                        .value("Your message has been submitted successfully."));

        assertThat(contactMessageRepository.count())
                .isEqualTo(initialCount + 1);

        ContactMessage savedMessage = contactMessageRepository.findAll()
                .stream()
                .filter(message -> message.getEmail()
                        .equals("http-integration@example.com"))
                .findFirst()
                .orElseThrow();

        Long messageId = savedMessage.getId();

        entityManager.flush();
        entityManager.clear();

        ContactMessage persistedMessage = contactMessageRepository
                .findById(messageId)
                .orElseThrow();

        assertThat(persistedMessage.getName()).isEqualTo("Alex Morgan");
        assertThat(persistedMessage.getEmail())
                .isEqualTo("http-integration@example.com");
        assertThat(persistedMessage.getSubject())
                .isEqualTo("HTTP Integration Test");
        assertThat(persistedMessage.getMessage())
                .isEqualTo("Testing the complete message submission flow.");
        assertThat(persistedMessage.getStatus())
                .isEqualTo(ContactMessageStatus.UNREAD);
        assertThat(persistedMessage.getCreatedAt()).isNotNull();
        assertThat(persistedMessage.getUpdatedAt()).isNotNull();
    }
}