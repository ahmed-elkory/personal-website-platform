package com.myportfolio.message;

import com.myportfolio.common.exception.GlobalExceptionHandler;
import com.myportfolio.message.dto.MessageSubmissionRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PublicMessageControllerTest {

    private MockMvc mockMvc;

    private ContactMessageService contactMessageService;

    private ContactMessageRateLimiter rateLimiter;

    private LocalValidatorFactoryBean validator;

    @BeforeEach
    void setUp() {
        contactMessageService = mock(ContactMessageService.class);

        validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();

        rateLimiter = mock(ContactMessageRateLimiter.class);

        PublicMessageController controller =
                new PublicMessageController(
                        contactMessageService,
                        rateLimiter
                );

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .setValidator(validator)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void shouldSubmitValidMessage() throws Exception {

        mockMvc.perform(post("/api/public/messages")
                        .with(request -> {
                            request.setRemoteAddr("127.0.0.1");
                            return request;
                        })
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "name": "Alex Morgan",
                                    "email": "alex@example.com",
                                    "subject": "Project Discussion",
                                    "message": "I would like to discuss a project."
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message")
                        .value("Your message has been submitted successfully."));



        verify(contactMessageService).submitMessage(
                new MessageSubmissionRequest(
                        "Alex Morgan",
                        "alex@example.com",
                        "Project Discussion",
                        "I would like to discuss a project."
                )
        );

        verify(rateLimiter).checkLimit("127.0.0.1");
    }

    @Test
    void shouldRejectInvalidEmail() throws Exception {

        mockMvc.perform(post("/api/public/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "name": "Alex Morgan",
                                    "email": "invalid-email",
                                    "subject": "Project Discussion",
                                    "message": "I would like to discuss a project."
                                }
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(contactMessageService, rateLimiter);
    }

    @Test
    void shouldRejectMissingRequiredFields() throws Exception {

        mockMvc.perform(post("/api/public/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "name": "Alex Morgan",
                                    "email": "alex@example.com"
                                }
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(contactMessageService, rateLimiter);
    }

    @Test
    void shouldRejectExcessivelyLongMessage() throws Exception {

        String longMessage = "a".repeat(5001);

        String request = """
                {
                    "name": "Alex Morgan",
                    "email": "alex@example.com",
                    "subject": "Project Discussion",
                    "message": "%s"
                }
                """.formatted(longMessage);

        mockMvc.perform(post("/api/public/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(contactMessageService, rateLimiter);
    }

    @Test
    void shouldRejectBlankMessage() throws Exception {

        mockMvc.perform(post("/api/public/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "name": "Alex Morgan",
                                    "email": "alex@example.com",
                                    "subject": "Project Discussion",
                                    "message": "   "
                                }
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(contactMessageService, rateLimiter);
    }
}