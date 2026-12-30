package com.myportfolio.security;
import com.myportfolio.contact.Contact;
import com.myportfolio.contact.ContactService;
import com.myportfolio.experience.ExperienceService;
import com.myportfolio.profile.Profile;
import com.myportfolio.profile.ProfileService;
import com.myportfolio.project.Project;
import com.myportfolio.project.ProjectService;
import com.myportfolio.message.ContactMessageService;


import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;


@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityConfigIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProfileService profileService;

    @MockitoBean
    private ExperienceService experienceService;

    @MockitoBean
    private ProjectService projectService;

    @MockitoBean
    private ContactService contactService;

    @MockitoBean
    private ContactMessageService contactMessageService;

    @Test
    void publicGetEndpointsShouldNotBeBlockedBySecurity() throws Exception {

        mockMvc.perform(get("/api/public/profile"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/public/experience"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/public/projects"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/public/projects/test-project"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/public/contact"))
                .andExpect(status().isOk());
    }

    @Test
    void unknownEndpointShouldBeDenied() throws Exception {

        mockMvc.perform(get("/api/unknown"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonGetMethodsShouldNotAccessPublicEndpoints() throws Exception {

        mockMvc.perform(post("/api/public/profile"))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/public/profile"))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/public/profile"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/public/profile"))
                .andExpect(status().isForbidden());
    }

    @Test
    void postWithoutCsrfTokenShouldReceiveForbiddenJsonResponse() throws Exception {

        mockMvc.perform(post("/api/public/profile"))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.error").value("Forbidden"))
                .andExpect(jsonPath("$.message")
                        .value("You do not have permission to access this resource."))
                .andExpect(jsonPath("$.path").value("/api/public/profile"));
    }

    @Test
    void postWithCsrfTokenShouldStillBeDeniedByAuthorization() throws Exception {

        mockMvc.perform(post("/api/public/profile").with(csrf()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logoutWithoutCsrfTokenShouldReceiveForbiddenJsonResponse()
            throws Exception {

        MockHttpSession session = new MockHttpSession();
        session.setAttribute("test", "active");

        mockMvc.perform(post("/api/auth/logout")
                        .session(session))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.error").value("Forbidden"))
                .andExpect(jsonPath("$.message")
                        .value("You do not have permission to access this resource."))
                .andExpect(jsonPath("$.path").value("/api/auth/logout"));

        // The session must remain valid because logout was rejected.
        assertEquals("active", session.getAttribute("test"));
    }

    @Test
    void logoutWithCsrfTokenShouldInvalidateSession() throws Exception {

        MockHttpSession session = new MockHttpSession();
        session.setAttribute("test", "active");

        mockMvc.perform(post("/api/auth/logout")
                        .session(session)
                        .with(csrf()))
                .andExpect(status().isNoContent());

        // Accessing an invalidated session should throw an exception.
        assertThrows(
                IllegalStateException.class,
                () -> session.getAttribute("test")
        );
    }

    @Test
    void anonymousUserShouldReceiveUnauthorizedJsonResponse() throws Exception {

        mockMvc.perform(get("/api/admin/test"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message")
                        .value("Authentication is required."))
                .andExpect(jsonPath("$.path").value("/api/admin/test"));
    }

    @Test
    void nonAdminUserShouldReceiveForbiddenJsonResponse() throws Exception {

        mockMvc.perform(get("/api/admin/test")
                        .with(user("regular-user").roles("USER")))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.error").value("Forbidden"))
                .andExpect(jsonPath("$.message")
                        .value("You do not have permission to access this resource."))
                .andExpect(jsonPath("$.path").value("/api/admin/test"));
    }

    @Test
    void administratorShouldPassAuthorizationForAdminEndpoints()
            throws Exception {

        mockMvc.perform(get("/api/admin/test")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isNotFound());
    }


    @Test
    void anonymousUserShouldNotAccessAdminProfile()
            throws Exception {

        mockMvc.perform(get("/api/admin/profile"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonAdminUserShouldNotAccessAdminProfile()
            throws Exception {

        mockMvc.perform(get("/api/admin/profile")
                        .with(user("regular-user").roles("USER")))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorShouldAccessAdminProfile()
            throws Exception {

        mockMvc.perform(get("/api/admin/profile")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk());
    }

    @Test
    void administratorShouldBeRequiredToProvideCsrfForProfileUpdate()
            throws Exception {

        mockMvc.perform(put("/api/admin/profile")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void anonymousUserShouldNotUpdateAdminProfile()
            throws Exception {

        mockMvc.perform(put("/api/admin/profile")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonAdminUserShouldNotUpdateAdminProfile()
            throws Exception {

        mockMvc.perform(put("/api/admin/profile")
                        .with(user("regular-user").roles("USER"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }


    @Test
    void anonymousUserShouldNotAccessAdminExperiences()
            throws Exception {

        mockMvc.perform(get("/api/admin/experiences"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonAdminUserShouldNotAccessAdminExperiences()
            throws Exception {

        mockMvc.perform(get("/api/admin/experiences")
                        .with(user("regular-user").roles("USER")))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorShouldAccessAdminExperiences()
            throws Exception {

        mockMvc.perform(get("/api/admin/experiences")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk());
    }

    @Test
    void administratorShouldBeRequiredToProvideCsrfForExperienceCreation()
            throws Exception {

        mockMvc.perform(post("/api/admin/experiences")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorShouldBeRequiredToProvideCsrfForExperienceUpdate()
            throws Exception {

        mockMvc.perform(put("/api/admin/experiences/1")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorShouldBeRequiredToProvideCsrfForExperienceDeletion()
            throws Exception {

        mockMvc.perform(delete("/api/admin/experiences/1")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isForbidden());
    }



    @Test
    void anonymousUserShouldNotAccessAdminProjects()
            throws Exception {

        mockMvc.perform(get("/api/admin/projects"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonAdminUserShouldNotAccessAdminProjects()
            throws Exception {

        mockMvc.perform(get("/api/admin/projects")
                        .with(user("regular-user").roles("USER")))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorShouldAccessAdminProjects()
            throws Exception {

        mockMvc.perform(get("/api/admin/projects")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isOk());
    }

    @Test
    void administratorShouldBeRequiredToProvideCsrfForProjectCreation()
            throws Exception {

        mockMvc.perform(post("/api/admin/projects")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorShouldBeRequiredToProvideCsrfForProjectUpdate()
            throws Exception {

        mockMvc.perform(put("/api/admin/projects/1")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorShouldBeRequiredToProvideCsrfForProjectDeletion()
            throws Exception {

        mockMvc.perform(delete("/api/admin/projects/1")
                        .with(user("admin").roles("ADMIN")))
                .andExpect(status().isForbidden());
    }



    @Test
    void anonymousUserShouldNotReorderAdminProjects()
            throws Exception {

        mockMvc.perform(put("/api/admin/projects/reorder")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                        {
                            "projectIds": []
                        }
                        """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void nonAdminUserShouldNotReorderAdminProjects()
            throws Exception {

        mockMvc.perform(put("/api/admin/projects/reorder")
                        .with(user("regular-user").roles("USER"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "projectIds": []
                            }
                            """))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorShouldBeRequiredToProvideCsrfForProjectReordering()
            throws Exception {

        mockMvc.perform(put("/api/admin/projects/reorder")
                        .with(user("admin").roles("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "projectIds": []
                            }
                            """))
                .andExpect(status().isForbidden());
    }

    @Test
    void administratorShouldReorderProjectsWithCsrfToken()
            throws Exception {

        when(projectService.reorderProjects(List.of()))
                .thenReturn(List.of());

        mockMvc.perform(put("/api/admin/projects/reorder")
                        .with(user("admin").roles("ADMIN"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "projectIds": []
                            }
                            """))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }


    @Test
    void anonymousVisitorShouldSubmitContactMessageWithCsrfToken()
            throws Exception {

        mockMvc.perform(post("/api/public/messages")
                        .with(csrf())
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
    }

    @Test
    void anonymousVisitorShouldNotSubmitContactMessageWithoutCsrfToken()
            throws Exception {

        mockMvc.perform(post("/api/public/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "name": "Alex Morgan",
                                "email": "alex@example.com",
                                "subject": "Project Discussion",
                                "message": "I would like to discuss a project."
                            }
                            """))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON
                ))
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.path")
                        .value("/api/public/messages"));
    }

    @BeforeEach
    void setUp() {

        // Profile
        Profile profile = mock(Profile.class);
        when(profileService.getProfile()).thenReturn(profile);

        // Experience
        when(experienceService.getAllExperiences())
                .thenReturn(List.of());

        // Projects
        when(projectService.getAllPublishedProjects())
                .thenReturn(List.of());
        when(projectService.getAllProjects())
                .thenReturn(List.of());

        Project project = mock(Project.class);
        when(project.getTechnologies()).thenReturn(List.of());

        when(projectService.getProjectBySlug("test-project"))
                .thenReturn(project);

        // Contact
        Contact contact = mock(Contact.class);
        when(contactService.getContact()).thenReturn(contact);
    }
}
