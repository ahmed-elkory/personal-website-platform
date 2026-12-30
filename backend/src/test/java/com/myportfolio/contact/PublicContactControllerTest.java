package com.myportfolio.contact;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PublicContactControllerTest {

    private MockMvc mockMvc;

    private ContactService contactService;

    @BeforeEach
    void setUp() {
        contactService = mock(ContactService.class);

        PublicContactController controller =
                new PublicContactController(contactService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .build();
    }

    @Test
    void getPublicContactShouldReturnContactInformation() throws Exception {

        Contact contact = mock(Contact.class);

        when(contact.getEmail()).thenReturn("hello@example.com");
        when(contact.getLocation()).thenReturn("Nouakchott, Mauritania");
        when(contact.getGithubUrl()).thenReturn("https://github.com/example");
        when(contact.getLinkedinUrl()).thenReturn("https://linkedin.com/in/example");
        when(contact.getXUrl()).thenReturn("https://x.com/example");
        when(contact.getFormHeadlineEn())
                .thenReturn("Let's Build Something Great.");

        when(contact.getFormHeadlineAr())
                .thenReturn("لنبنِ شيئاً رائعاً معاً");

        when(contact.getFormHeadlineAccentEn())
                .thenReturn("Together.");

        when(contact.getFormHeadlineAccentAr())
                .thenReturn("معاً.");

        when(contact.getFormDescriptionEn())
                .thenReturn("Have a project in mind? I'd love to hear from you.");

        when(contact.getFormDescriptionAr())
                .thenReturn("هل لديك مشروع في ذهنك؟ يسعدني أن أسمع منك.");

        when(contactService.getContact()).thenReturn(contact);

        mockMvc.perform(get("/api/public/contact"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("hello@example.com"))
                .andExpect(jsonPath("$.location").value("Nouakchott, Mauritania"))
                .andExpect(jsonPath("$.githubUrl")
                        .value("https://github.com/example"))
                .andExpect(jsonPath("$.linkedinUrl")
                        .value("https://linkedin.com/in/example"))
                .andExpect(jsonPath("$.xUrl")
                        .value("https://x.com/example"))
                .andExpect(jsonPath("$.formHeadlineEn")
                        .value("Let's Build Something Great."))
                .andExpect(jsonPath("$.formHeadlineAr")
                        .value("لنبنِ شيئاً رائعاً معاً"))
                .andExpect(jsonPath("$.formHeadlineAccentEn")
                        .value("Together."))
                .andExpect(jsonPath("$.formHeadlineAccentAr")
                        .value("معاً."))
                .andExpect(jsonPath("$.formDescriptionEn")
                        .value("Have a project in mind? I'd love to hear from you."))
                .andExpect(jsonPath("$.formDescriptionAr")
                        .value("هل لديك مشروع في ذهنك؟ يسعدني أن أسمع منك."));
    }
}