package com.myportfolio.project;

import com.myportfolio.project.dto.ProjectCreateUpdateRequest;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ProjectServiceIntegrationTest {

    @Autowired
    private ProjectService projectService;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private EntityManager entityManager;


    @Test
    void shouldRejectNonexistentProjectIdsWhenReordering() {

        Project first = projectService.createProject(
                createRequest("first-project", true, List.of("Java"))
        );

        assertThatThrownBy(() ->
                projectService.reorderProjects(
                        List.of(first.getId(), Long.MAX_VALUE)
                )
        )
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("every existing project ID");
    }




    @Test
    void shouldRejectNullProjectIdsWhenReordering() {

        Project first = projectService.createProject(
                createRequest("first-project", true, List.of("Java"))
        );

        assertThatThrownBy(() ->
                projectService.reorderProjects(
                        java.util.Arrays.asList(first.getId(), null)
                )
        )
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("cannot be null");
    }




    @Test
    void shouldRejectNonPositiveProjectIdsWhenReordering() {

        assertThatThrownBy(() ->
                projectService.reorderProjects(List.of(0L))
        )
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("positive");
    }




    @Test
    void shouldRejectNullProjectIdListWhenReordering() {

        assertThatThrownBy(() ->
                projectService.reorderProjects(null)
        )
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("cannot be null");
    }

    @Test
    void shouldReorderProjectsAndPersistNewOrder() {

        Project first = projectService.createProject(
                createRequest("first-project", true, List.of("Java"))
        );

        Project second = projectService.createProject(
                createRequest("second-project", true, List.of("React"))
        );

        Project third = projectService.createProject(
                createRequest("third-project", false, List.of("MySQL"))
        );

        List<Project> reordered = projectService.reorderProjects(
                List.of(third.getId(), first.getId(), second.getId())
        );

        assertThat(reordered)
                .extracting(Project::getId)
                .containsExactly(
                        third.getId(),
                        first.getId(),
                        second.getId()
                );

        assertThat(reordered)
                .extracting(Project::getDisplayOrder)
                .containsExactly(0, 1, 2);

        entityManager.flush();
        entityManager.clear();

        List<Project> persistedProjects = projectService.getAllProjects();

        assertThat(persistedProjects)
                .extracting(Project::getId)
                .containsExactly(
                        third.getId(),
                        first.getId(),
                        second.getId()
                );

        assertThat(persistedProjects)
                .extracting(Project::getDisplayOrder)
                .containsExactly(0, 1, 2);
    }



    @Test
    void shouldRejectDuplicateProjectIdsWhenReordering() {

        Project first = projectService.createProject(
                createRequest("first-project", true, List.of("Java"))
        );

        Project second = projectService.createProject(
                createRequest("second-project", true, List.of("React"))
        );

        assertThatThrownBy(() ->
                projectService.reorderProjects(
                        List.of(first.getId(), second.getId(), first.getId())
                )
        )
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Duplicate project IDs");
    }


    @Test
    void shouldRejectReorderingWhenProjectIdsAreMissing() {

        Project first = projectService.createProject(
                createRequest("first-project", true, List.of("Java"))
        );

        projectService.createProject(
                createRequest("second-project", true, List.of("React"))
        );

        assertThatThrownBy(() ->
                projectService.reorderProjects(List.of(first.getId()))
        )
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("every existing project ID");
    }



    @Test
    void shouldAcceptEmptyListWhenNoProjectsExist() {

        List<Project> reordered = projectService.reorderProjects(List.of());

        assertThat(reordered).isEmpty();
    }

    @Test
    void shouldCreateProjectWithTechnologies() {

        Project project = projectService.createProject(
                createRequest("my-project", true, List.of("Java", "Spring Boot"))
        );

        assertThat(project.getId()).isNotNull();
        assertThat(project.getTitle()).isEqualTo("My Project");
        assertThat(project.getSlug()).isEqualTo("my-project");
        assertThat(project.getTechnologies()).hasSize(2);


        entityManager.flush();
        entityManager.clear();

        Project persistedProject = projectService.getProjectById(project.getId());

        assertThat(persistedProject.getTechnologies())
                .hasSize(2)
                .extracting(ProjectTechnology::getTechnology)
                .containsExactly("Java", "Spring Boot");
    }

    @Test
    void shouldRetrievePublishedProjectsOnly() {

        projectService.createProject(
                createRequest("published-project", true, List.of("Java"))
        );

        projectService.createProject(
                createRequest("draft-project", false, List.of("React"))
        );

        List<Project> projects = projectService.getAllPublishedProjects();

        assertThat(projects)
                .extracting(Project::getSlug)
                .contains("published-project")
                .doesNotContain("draft-project");

        assertThat(projects)
                .allMatch(Project::isPublished);
    }

    @Test
    void shouldRetrieveAllProjectsForAdministration() {

        projectService.createProject(
                createRequest("published-project", true, List.of("Java"))
        );

        projectService.createProject(
                createRequest("draft-project", false, List.of("React"))
        );

        assertThat(projectService.getAllProjects())
                .extracting(Project::getSlug)
                .contains("published-project", "draft-project");
    }

    @Test
    void shouldRetrievePublishedProjectBySlug() {

        projectService.createProject(
                createRequest("my-project", true, List.of("Java"))
        );

        Project project = projectService.getProjectBySlug("MY-PROJECT");

        assertThat(project.getSlug()).isEqualTo("my-project");
    }

    @Test
    void shouldNotExposeUnpublishedProjectBySlug() {

        projectService.createProject(
                createRequest("draft-project", false, List.of("Java"))
        );

        assertThatThrownBy(
                () -> projectService.getProjectBySlug("draft-project")
        ).isInstanceOf(EntityNotFoundException.class);
    }

    @Test
    void shouldUpdateProjectAndSynchronizeTechnologies() {

        Project project = projectService.createProject(
                createRequest(
                        "my-project",
                        true,
                        List.of("Java", "Spring Boot", "MySQL")
                )
        );

        ProjectCreateUpdateRequest updateRequest =
                createRequest(
                        "updated-project",
                        true,
                        List.of("Java", "React")
                );

        Project updated = projectService.updateProject(
                project.getId(),
                updateRequest
        );

        assertThat(updated.getSlug()).isEqualTo("updated-project");
        assertThat(updated.getTechnologies()).hasSize(2);

        entityManager.flush();
        entityManager.clear();

        List<ProjectTechnology> technologies = entityManager.createQuery(
                        """
                        SELECT technology
                        FROM ProjectTechnology technology
                        WHERE technology.project.id = :projectId
                        ORDER BY technology.displayOrder ASC
                        """,
                        ProjectTechnology.class
                )
                .setParameter("projectId", project.getId())
                .getResultList();

        assertThat(technologies)
                .extracting(ProjectTechnology::getTechnology)
                .containsExactly("Java", "React");
    }

    @Test
    void shouldRejectDuplicateSlugs() {

        projectService.createProject(
                createRequest("my-project", true, List.of("Java"))
        );

        assertThatThrownBy(
                () -> projectService.createProject(
                        createRequest("my-project", true, List.of("React"))
                )
        ).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("already exists");
    }

    @Test
    void shouldRejectDuplicateTechnologiesIgnoringCase() {

        assertThatThrownBy(
                () -> projectService.createProject(
                        createRequest(
                                "my-project",
                                true,
                                List.of("Java", "java")
                        )
                )
        ).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Duplicate technology");
    }

    @Test
    void shouldRejectInvalidUrls() {

        ProjectCreateUpdateRequest request = new ProjectCreateUpdateRequest(
                "My Project",
                "مشروعي",
                "my-project",
                "Web Development",
                "تطوير الويب",
                "Project description",
                "وصف المشروع",
                "Problem solved",
                "المشكلة",
                "Architecture strategy",
                "استراتيجية الهندسة",
                "javascript:alert(1)",
                null,
                null,
                ProjectStatus.COMPLETED,
                false,
                true,
                0,
                List.of("Java")
        );

        assertThatThrownBy(
                () -> projectService.createProject(request)
        ).isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("URL");
    }

    @Test
    void shouldDeleteProjectAndItsTechnologies() {

        Project project = projectService.createProject(
                createRequest("my-project", true, List.of("Java", "MySQL"))
        );

        Long projectId = project.getId();

        projectService.deleteProject(projectId);

        entityManager.flush();
        entityManager.clear();

        assertThat(projectRepository.findById(projectId)).isEmpty();

        Long technologyCount = entityManager.createQuery(
                        """
                        SELECT COUNT(technology)
                        FROM ProjectTechnology technology
                        WHERE technology.project.id = :projectId
                        """,
                        Long.class
                )
                .setParameter("projectId", projectId)
                .getSingleResult();

        assertThat(technologyCount).isZero();
    }

    @Test
    void shouldThrowExceptionWhenProjectDoesNotExist() {

        Long nonexistentId = Long.MAX_VALUE;

        assertThatThrownBy(
                () -> projectService.getProjectById(nonexistentId)
        ).isInstanceOf(EntityNotFoundException.class);

        assertThatThrownBy(
                () -> projectService.updateProject(
                        nonexistentId,
                        createRequest("my-project", true, List.of("Java"))
                )
        ).isInstanceOf(EntityNotFoundException.class);

        assertThatThrownBy(
                () -> projectService.deleteProject(nonexistentId)
        ).isInstanceOf(EntityNotFoundException.class);
    }

    private ProjectCreateUpdateRequest createRequest(
            String slug,
            boolean published,
            List<String> technologies
    ) {
        return new ProjectCreateUpdateRequest(
                "My Project",
                "مشروعي",
                slug,
                "Web Development",
                "تطوير الويب",
                "Project description",
                "وصف المشروع",
                "Problem solved",
                "المشكلة",
                "Architecture strategy",
                "استراتيجية الهندسة",
                "https://github.com/example/project",
                "https://example.com",
                "https://example.com/image.png",
                ProjectStatus.COMPLETED,
                false,
                published,
                0,
                technologies
        );
    }
}