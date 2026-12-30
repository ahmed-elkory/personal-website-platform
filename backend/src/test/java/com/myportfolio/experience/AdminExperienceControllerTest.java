package com.myportfolio.experience;

import tools.jackson.databind.ObjectMapper;
import com.myportfolio.experience.dto.ExperienceCreateUpdateRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.lang.reflect.Field;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminExperienceControllerTest {

    private MockMvc mockMvc;

    private ExperienceService experienceService;

    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        experienceService = mock(ExperienceService.class);
        objectMapper = new ObjectMapper();

        AdminExperienceController controller =
                new AdminExperienceController(experienceService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .build();
    }

    @Test
    void getAllExperiencesShouldReturnExperienceData() throws Exception {
        Experience experience = createExperience(1L);

        when(experienceService.getAllExperiences())
                .thenReturn(List.of(experience));

        mockMvc.perform(get("/api/admin/experiences"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].titleEn")
                        .value("Software Engineer"))
                .andExpect(jsonPath("$[0].companyEn")
                        .value("CMP"))
                .andExpect(jsonPath("$[0].displayOrder")
                        .value(1))
                .andExpect(jsonPath("$[0].technologies[0]")
                        .value("Java"))
                .andExpect(jsonPath("$[0].technologies[1]")
                        .value("Spring Boot"));
    }

    @Test
    void getExperienceByIdShouldReturnExperienceData() throws Exception {
        Experience experience = createExperience(1L);

        when(experienceService.getExperienceById(1L))
                .thenReturn(experience);

        mockMvc.perform(get("/api/admin/experiences/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.titleEn")
                        .value("Software Engineer"))
                .andExpect(jsonPath("$.companyEn")
                        .value("CMP"))
                .andExpect(jsonPath("$.displayOrder")
                        .value(1));
    }

    @Test
    void createExperienceShouldReturnCreatedExperience() throws Exception {
        Experience experience = createExperience(1L);

        when(experienceService.createExperience(
                any(ExperienceCreateUpdateRequest.class)
        )).thenReturn(experience);

        mockMvc.perform(post("/api/admin/experiences")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                validRequest()
                        )))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.displayOrder").value(1))
                .andExpect(jsonPath("$.technologies[0]").value("Java"))
                .andExpect(jsonPath("$.titleEn")
                        .value("Software Engineer"));

        verify(experienceService).createExperience(
                any(ExperienceCreateUpdateRequest.class)
        );
    }

    @Test
    void updateExperienceShouldReturnUpdatedExperience() throws Exception {
        Experience experience = createExperience(1L);

        when(experienceService.updateExperience(
                eq(1L),
                any(ExperienceCreateUpdateRequest.class)
        )).thenReturn(experience);

        mockMvc.perform(put("/api/admin/experiences/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                validRequest()
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.displayOrder").value(1))
                .andExpect(jsonPath("$.titleEn")
                        .value("Software Engineer"));

        verify(experienceService).updateExperience(
                eq(1L),
                any(ExperienceCreateUpdateRequest.class)
        );
    }

    @Test
    void deleteExperienceShouldReturnNoContent() throws Exception {
        mockMvc.perform(delete("/api/admin/experiences/1"))
                .andExpect(status().isNoContent());

        verify(experienceService).deleteExperience(1L);
    }

    private Experience createExperience(Long id) throws Exception {
        Experience experience = new Experience(
                "Software Engineer",
                "مهندس برمجيات",
                "CMP",
                "المركز الموريتاني للبرمجة",
                "https://example.com",
                "May 2024",
                "August 2025",
                false,
                "Developed backend applications.",
                "تطوير تطبيقات الواجهة الخلفية.",
                1
        );

        experience.addTechnology(
                new ExperienceTechnology("Spring Boot", 2)
        );

        experience.addTechnology(
                new ExperienceTechnology("Java", 1)
        );

        Field idField = Experience.class.getDeclaredField("id");
        idField.setAccessible(true);
        idField.set(experience, id);

        return experience;
    }

    private ExperienceCreateUpdateRequest validRequest() {
        return new ExperienceCreateUpdateRequest(
                "Software Engineer",
                "مهندس برمجيات",
                "CMP",
                "المركز الموريتاني للبرمجة",
                "https://example.com",
                "May 2024",
                "August 2025",
                false,
                "Developed backend applications.",
                "تطوير تطبيقات الواجهة الخلفية.",
                1,
                List.of("Java", "Spring Boot")
        );
    }
}