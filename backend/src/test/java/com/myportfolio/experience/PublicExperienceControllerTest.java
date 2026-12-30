package com.myportfolio.experience;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PublicExperienceControllerTest {

    private MockMvc mockMvc;

    private ExperienceService experienceService;

    @BeforeEach
    void setUp() {
        experienceService = mock(ExperienceService.class);

        PublicExperienceController controller =
                new PublicExperienceController(experienceService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .build();
    }

    @Test
    void getPublicExperiencesShouldReturnExperienceData() throws Exception {

        Experience experience = new Experience(
                "Software Engineer Intern",
                "متدرب مهندس برمجيات",
                "Mattel",
                "ماتل",
                "https://example.com",
                "June 2023",
                "December 2023",
                false,
                "Developed backend services",
                "تطوير خدمات الواجهة الخلفية",
                1
        );

        ExperienceTechnology springBoot =
                new ExperienceTechnology("Spring Boot", 2);

        ExperienceTechnology java =
                new ExperienceTechnology("Java", 1);

        experience.addTechnology(springBoot);
        experience.addTechnology(java);

        when(experienceService.getAllExperiences())
                .thenReturn(List.of(experience));

        mockMvc.perform(get("/api/public/experience"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].titleEn")
                        .value("Software Engineer Intern"))
                .andExpect(jsonPath("$[0].titleAr")
                        .value("متدرب مهندس برمجيات"))
                .andExpect(jsonPath("$[0].companyEn")
                        .value("Mattel"))
                .andExpect(jsonPath("$[0].achievementsEn")
                        .value("Developed backend services"))
                .andExpect(jsonPath("$[0].technologies[0]")
                        .value("Java"))
                .andExpect(jsonPath("$[0].technologies[1]")
                        .value("Spring Boot"));
    }
}