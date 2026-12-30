package com.myportfolio.project;

import com.myportfolio.common.exception.GlobalExceptionHandler;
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

import jakarta.persistence.EntityNotFoundException;

import static org.mockito.Mockito.doThrow;

class PublicProjectControllerTest {

    private MockMvc mockMvc;

    private ProjectService projectService;

    @BeforeEach
    void setUp() {
        projectService = mock(ProjectService.class);

        PublicProjectController controller =
                new PublicProjectController(projectService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private Project createProject() {

        Project project = new Project(
                "MyPortfolio",
                "معرض أعمالي",
                "myportfolio",
                "Web Application",
                "تطبيق ويب",
                "Personal portfolio platform",
                "منصة معرض أعمال شخصي",
                "Centralizes professional information",
                "يجمع المعلومات المهنية",
                "Modular architecture with Spring Boot",
                "بنية معيارية باستخدام Spring Boot",
                "https://github.com/example/myportfolio",
                "https://example.com",
                "/images/myportfolio.png",
                ProjectStatus.COMPLETED,
                true,
                true,
                1
        );

        ProjectTechnology springBoot =
                new ProjectTechnology("Spring Boot", 2);

        ProjectTechnology nextJs =
                new ProjectTechnology("Next.js", 1);

        project.addTechnology(springBoot);
        project.addTechnology(nextJs);

        return project;
    }

    @Test
    void getPublicProjectsShouldReturnPublishedProjects() throws Exception {

        Project project = createProject();

        when(projectService.getAllPublishedProjects())
                .thenReturn(List.of(project));

        mockMvc.perform(get("/api/public/projects"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("MyPortfolio"))
                .andExpect(jsonPath("$[0].titleAr").value("معرض أعمالي"))
                .andExpect(jsonPath("$[0].slug").value("myportfolio"))
                .andExpect(jsonPath("$[0].status").value("COMPLETED"))
                .andExpect(jsonPath("$[0].featured").value(true))
                .andExpect(jsonPath("$[0].technologies[0]").value("Next.js"))
                .andExpect(jsonPath("$[0].technologies[1]").value("Spring Boot"));
    }

    @Test
    void getPublicProjectBySlugShouldReturnRequestedProject() throws Exception {

        Project project = createProject();

        when(projectService.getProjectBySlug("myportfolio"))
                .thenReturn(project);

        mockMvc.perform(get("/api/public/projects/{slug}", "myportfolio"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("MyPortfolio"))
                .andExpect(jsonPath("$.slug").value("myportfolio"))
                .andExpect(jsonPath("$.description")
                        .value("Personal portfolio platform"))
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.technologies[0]").value("Next.js"))
                .andExpect(jsonPath("$.technologies[1]").value("Spring Boot"));
    }


    @Test
    void getPublicProjectBySlugShouldReturnNotFoundWhenProjectDoesNotExist()
            throws Exception {

        String slug = "nonexistent-project";

        when(projectService.getProjectBySlug(slug))
                .thenThrow(new EntityNotFoundException(
                        "Published project not found with slug: " + slug
                ));

        mockMvc.perform(get("/api/public/projects/{slug}", slug))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message")
                        .value("The requested resource was not found."))
                .andExpect(jsonPath("$.path")
                        .value("/api/public/projects/" + slug));
    }
}