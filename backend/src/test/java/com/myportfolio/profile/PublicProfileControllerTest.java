package com.myportfolio.profile;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PublicProfileControllerTest {

    private MockMvc mockMvc;

    private ProfileService profileService;

    @BeforeEach
    void setUp() {
        profileService = mock(ProfileService.class);

        PublicProfileController controller =
                new PublicProfileController(profileService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .build();
    }

    @Test
    void getPublicProfileShouldReturnProfileData() throws Exception {

        Profile profile = mock(Profile.class);

        when(profile.getFullNameEn()).thenReturn("Jane Developer");
        when(profile.getFullNameAr()).thenReturn("ليلى منصور");
        when(profile.getHeadlineEn()).thenReturn("Software Engineer");
        when(profile.getHeadlineAr()).thenReturn("مهندس برمجيات");
        when(profile.getBioEn()).thenReturn("Backend and frontend developer");
        when(profile.getBioAr()).thenReturn("مطور برمجيات");

        when(profileService.getProfile()).thenReturn(profile);

        mockMvc.perform(get("/api/public/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullNameEn").value("Jane Developer"))
                .andExpect(jsonPath("$.fullNameAr").value("ليلى منصور"))
                .andExpect(jsonPath("$.headlineEn").value("Software Engineer"))
                .andExpect(jsonPath("$.headlineAr").value("مهندس برمجيات"))
                .andExpect(jsonPath("$.bioEn").value("Backend and frontend developer"))
                .andExpect(jsonPath("$.bioAr").value("مطور برمجيات"));
    }
}