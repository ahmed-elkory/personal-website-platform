package com.myportfolio.project;

import com.myportfolio.project.dto.AdminProjectResponse;
import com.myportfolio.project.dto.ProjectCreateUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.myportfolio.project.dto.ProjectReorderRequest;

import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/admin/projects")
public class AdminProjectController {

    private final ProjectService projectService;

    public AdminProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public List<AdminProjectResponse> getAllProjects() {
        return projectService.getAllProjects()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public AdminProjectResponse getProjectById(@PathVariable Long id) {
        return toResponse(projectService.getProjectById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminProjectResponse createProject(
            @Valid @RequestBody ProjectCreateUpdateRequest request
    ) {
        return toResponse(projectService.createProject(request));
    }

    @PutMapping("/{id}")
    public AdminProjectResponse updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectCreateUpdateRequest request
    ) {
        return toResponse(projectService.updateProject(id, request));
    }

    @PutMapping("/reorder")
    public List<AdminProjectResponse> reorderProjects(
            @Valid @RequestBody ProjectReorderRequest request
    ) {
        return projectService.reorderProjects(request.projectIds())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
    }

    private AdminProjectResponse toResponse(Project project) {
        List<String> technologies = project.getTechnologies()
                .stream()
                .sorted(Comparator.comparing(ProjectTechnology::getDisplayOrder))
                .map(ProjectTechnology::getTechnology)
                .toList();

        return new AdminProjectResponse(
                project.getId(),
                project.getTitle(),
                project.getTitleAr(),
                project.getSlug(),
                project.getCategory(),
                project.getCategoryAr(),
                project.getDescription(),
                project.getDescriptionAr(),
                project.getProblemSolved(),
                project.getProblemSolvedAr(),
                project.getArchitectureStrategy(),
                project.getArchitectureStrategyAr(),
                project.getRepositoryUrl(),
                project.getDemoUrl(),
                project.getImageUrl(),
                project.getStatus(),
                project.isFeatured(),
                project.isPublished(),
                project.getDisplayOrder(),
                technologies
        );
    }
}