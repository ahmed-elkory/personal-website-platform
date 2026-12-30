package com.myportfolio.contact;

import tools.jackson.databind.ObjectMapper;
import com.myportfolio.contact.dto.ContactUpdateRequest;
import jakarta.validation.Validation;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import org.springframework.validation.beanvalidation.SpringValidatorAdapter;

import java.lang.reflect.Field;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminContactControllerTest {

    private MockMvc mockMvc;
    private ContactService contactService;
    private ObjectMapper objectMapper;
    private ValidatorFactory validatorFactory;

    @BeforeEach
    void setUp() {
        contactService = mock(ContactService.class);
        objectMapper = new ObjectMapper();
        validatorFactory = Validation.buildDefaultValidatorFactory();

        AdminContactController controller =
                new AdminContactController(contactService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .setValidator(
                        new SpringValidatorAdapter(
                                validatorFactory.getValidator()
                        )
                )
                .build();
    }

    @AfterEach
    void tearDown() {
        validatorFactory.close();
    }

    @Test
    void getContactShouldReturnAllConfigurationFields() throws Exception {
        Contact contact = createContact();

        when(contactService.getContact()).thenReturn(contact);

        mockMvc.perform(get("/api/admin/contact"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email")
                        .value("contact@example.com"))
                .andExpect(jsonPath("$.location")
                        .value("Nouakchott"))
                .andExpect(jsonPath("$.githubUrl")
                        .value("https://github.com/example"))
                .andExpect(jsonPath("$.linkedinUrl")
                        .value("https://linkedin.com/in/example"))
                .andExpect(jsonPath("$.xUrl")
                        .value("https://x.com/example"))
                .andExpect(jsonPath("$.formHeadlineEn")
                        .value("Contact me"))
                .andExpect(jsonPath("$.formHeadlineAr")
                        .value("تواصل معي"))
                .andExpect(jsonPath("$.formHeadlineAccentEn")
                        .value("Together."))
                .andExpect(jsonPath("$.formHeadlineAccentAr")
                        .value("معاً."))
                .andExpect(jsonPath("$.formDescriptionEn")
                        .value("Send me a message."))
                .andExpect(jsonPath("$.formDescriptionAr")
                        .value("أرسل لي رسالة."));

        verify(contactService).getContact();
    }

    @Test
    void updateContactShouldReturnUpdatedConfiguration() throws Exception {
        Contact contact = createContact();

        when(contactService.updateContact(
                any(ContactUpdateRequest.class)
        )).thenReturn(contact);

        mockMvc.perform(put("/api/admin/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                validRequest()
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email")
                        .value("contact@example.com"))
                .andExpect(jsonPath("$.location")
                        .value("Nouakchott"))
                .andExpect(jsonPath("$.formHeadlineEn")
                        .value("Contact me"))
                .andExpect(jsonPath("$.formHeadlineAccentEn")
                        .value("Together."))
                .andExpect(jsonPath("$.formHeadlineAccentAr")
                        .value("معاً."));

        verify(contactService).updateContact(
                any(ContactUpdateRequest.class)
        );
    }

    @Test
    void updateContactShouldRejectInvalidEmail() throws Exception {
        ContactUpdateRequest request = new ContactUpdateRequest(
                "invalid-email",
                "Nouakchott",
                null, null, null,
                null, null, null, null, null, null
        );

        mockMvc.perform(put("/api/admin/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(contactService);
    }

    @Test
    void updateContactShouldRejectBlankEmail() throws Exception {
        ContactUpdateRequest request = new ContactUpdateRequest(
                " ",
                "Nouakchott",
                null, null, null,
                null, null, null, null, null, null
        );

        mockMvc.perform(put("/api/admin/contact")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(contactService);
    }

    private Contact createContact() throws Exception {
        Contact contact = new Contact();

        contact.updateDetails(
                "contact@example.com",
                "Nouakchott",
                "https://github.com/example",
                "https://linkedin.com/in/example",
                "https://x.com/example",
                "Contact me",
                "تواصل معي",
                "Together.",
                "معاً.",
                "Send me a message.",
                "أرسل لي رسالة."
        );

        Field idField = Contact.class.getDeclaredField("id");
        idField.setAccessible(true);
        idField.set(contact, 1L);

        return contact;
    }

    private ContactUpdateRequest validRequest() {
        return new ContactUpdateRequest(
                "contact@example.com",
                "Nouakchott",
                "https://github.com/example",
                "https://linkedin.com/in/example",
                "https://x.com/example",
                "Contact me",
                "تواصل معي",
                "Together.",
                "معاً.",
                "Send me a message.",
                "أرسل لي رسالة."
        );
    }
}