package com.myportfolio.project;

import tools.jackson.databind.ObjectMapper;
import com.myportfolio.project.dto.ProjectCreateUpdateRequest;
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


import jakarta.persistence.EntityNotFoundException;
import com.myportfolio.common.exception.GlobalExceptionHandler;

class AdminProjectControllerTest {

    private MockMvc mockMvc;

    private ProjectService projectService;

    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        projectService = mock(ProjectService.class);
        objectMapper = new ObjectMapper();

        AdminProjectController controller =
                new AdminProjectController(projectService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }


    @Test
    void reorderProjectsShouldReturnProjectsInRequestedOrder()
            throws Exception {

        Project first = createProject(1L, true);
        Project second = createProject(2L, true);
        Project third = createProject(3L, false);

        List<Project> reordered = List.of(third, first, second);

        when(projectService.reorderProjects(List.of(3L, 1L, 2L)))
                .thenReturn(reordered);

        mockMvc.perform(put("/api/admin/projects/reorder")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "projectIds": [3, 1, 2]
                            }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].id").value(3))
                .andExpect(jsonPath("$[1].id").value(1))
                .andExpect(jsonPath("$[2].id").value(2));

        verify(projectService).reorderProjects(List.of(3L, 1L, 2L));
    }



    @Test
    void reorderProjectsShouldReturnEmptyArrayWhenNoProjectsExist()
            throws Exception {

        when(projectService.reorderProjects(List.of()))
                .thenReturn(List.of());

        mockMvc.perform(put("/api/admin/projects/reorder")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "projectIds": []
                            }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        verify(projectService).reorderProjects(List.of());
    }



    @Test
    void reorderProjectsWithNullIdsShouldReturnBadRequest()
            throws Exception {

        mockMvc.perform(put("/api/admin/projects/reorder")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "projectIds": [1, null]
                            }
                            """))
                .andExpect(status().isBadRequest());

        verify(projectService, never())
                .reorderProjects(any());
    }



    @Test
    void reorderProjectsWithNonPositiveIdsShouldReturnBadRequest()
            throws Exception {

        mockMvc.perform(put("/api/admin/projects/reorder")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                                "projectIds": [1, 0]
                            }
                            """))
                .andExpect(status().isBadRequest());

        verify(projectService, never())
                .reorderProjects(any());
    }

    @Test
    void getAllProjectsShouldReturnProjectDataIncludingDrafts()
            throws Exception {

        Project publishedProject = createProject(1L, true);
        Project draftProject = createProject(2L, false);

        when(projectService.getAllProjects())
                .thenReturn(List.of(publishedProject, draftProject));

        mockMvc.perform(get("/api/admin/projects"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].title")
                        .value("MyPortfolio"))
                .andExpect(jsonPath("$[0].published").value(true))
                .andExpect(jsonPath("$[0].technologies[0]")
                        .value("Java"))
                .andExpect(jsonPath("$[0].technologies[1]")
                        .value("Spring Boot"))
                .andExpect(jsonPath("$[1].id").value(2))
                .andExpect(jsonPath("$[1].published").value(false));
    }

    @Test
    void getProjectByIdShouldReturnProjectData() throws Exception {
        Project project = createProject(1L, true);

        when(projectService.getProjectById(1L))
                .thenReturn(project);

        mockMvc.perform(get("/api/admin/projects/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title")
                        .value("MyPortfolio"))
                .andExpect(jsonPath("$.slug")
                        .value("myportfolio"))
                .andExpect(jsonPath("$.status")
                        .value("IN_PROGRESS"))
                .andExpect(jsonPath("$.featured").value(true))
                .andExpect(jsonPath("$.published").value(true))
                .andExpect(jsonPath("$.displayOrder").value(1));
    }

    @Test
    void createProjectShouldReturnCreatedProject() throws Exception {
        Project project = createProject(1L, true);

        when(projectService.createProject(
                any(ProjectCreateUpdateRequest.class)
        )).thenReturn(project);

        mockMvc.perform(post("/api/admin/projects")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                validRequest()
                        )))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title")
                        .value("MyPortfolio"))
                .andExpect(jsonPath("$.technologies[0]")
                        .value("Java"));

        verify(projectService).createProject(
                any(ProjectCreateUpdateRequest.class)
        );
    }

    @Test
    void updateProjectShouldReturnUpdatedProject() throws Exception {
        Project project = createProject(1L, true);

        when(projectService.updateProject(
                eq(1L),
                any(ProjectCreateUpdateRequest.class)
        )).thenReturn(project);

        mockMvc.perform(put("/api/admin/projects/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                validRequest()
                        )))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title")
                        .value("MyPortfolio"));

        verify(projectService).updateProject(
                eq(1L),
                any(ProjectCreateUpdateRequest.class)
        );
    }

    @Test
    void deleteProjectShouldReturnNoContent() throws Exception {
        mockMvc.perform(delete("/api/admin/projects/1"))
                .andExpect(status().isNoContent());

        verify(projectService).deleteProject(1L);
    }

    private Project createProject(Long id, boolean published)
            throws Exception {

        Project project = new Project(
                "MyPortfolio",
                "محفظتي الشخصية",
                "myportfolio",
                "Web Application",
                "تطبيق ويب",
                "A professional software engineering portfolio.",
                "محفظة احترافية لهندسة البرمجيات.",
                "A centralized professional presentation.",
                "تقديم مهني مركزي.",
                "Next.js frontend with Spring Boot backend.",
                "واجهة Next.js وخلفية Spring Boot.",
                "https://github.com/example/myportfolio",
                "https://example.com",
                null,
                ProjectStatus.IN_PROGRESS,
                true,
                published,
                1
        );

        project.addTechnology(
                new ProjectTechnology("Spring Boot", 2)
        );

        project.addTechnology(
                new ProjectTechnology("Java", 1)
        );

        Field idField = Project.class.getDeclaredField("id");
        idField.setAccessible(true);
        idField.set(project, id);

        return project;
    }

    private ProjectCreateUpdateRequest validRequest() {
        return new ProjectCreateUpdateRequest(
                "MyPortfolio",
                "محفظتي الشخصية",
                "myportfolio",
                "Web Application",
                "تطبيق ويب",
                "A professional software engineering portfolio.",
                "محفظة احترافية لهندسة البرمجيات.",
                "A centralized professional presentation.",
                "تقديم مهني مركزي.",
                "Next.js frontend with Spring Boot backend.",
                "واجهة Next.js وخلفية Spring Boot.",
                "https://github.com/example/myportfolio",
                "https://example.com",
                null,
                ProjectStatus.IN_PROGRESS,
                true,
                true,
                1,
                List.of("Java", "Spring Boot")
        );
    }

    @Test
    void createProjectWithInvalidDataShouldReturnBadRequest()
            throws Exception {

        String invalidRequest = """
            {
                "title": "",
                "slug": "invalid-project",
                "description": "Test description",
                "status": "IN_PROGRESS",
                "featured": false,
                "published": false,
                "displayOrder": 0,
                "technologies": []
            }
            """;

        mockMvc.perform(post("/api/admin/projects")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidRequest))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message")
                        .value("The request contains invalid data."));

        verify(projectService, never())
                .createProject(any(ProjectCreateUpdateRequest.class));
    }


    @Test
    void getNonexistentProjectShouldReturnNotFound()
            throws Exception {

        when(projectService.getProjectById(999L))
                .thenThrow(new EntityNotFoundException(
                        "Project not found with ID: 999"
                ));

        mockMvc.perform(get("/api/admin/projects/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message")
                        .value("The requested resource was not found."));

        verify(projectService).getProjectById(999L);
    }
}
