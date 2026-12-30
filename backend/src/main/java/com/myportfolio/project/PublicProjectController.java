package com.myportfolio.project;

import com.myportfolio.project.dto.PublicProjectResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/public/projects")
public class PublicProjectController {

    private final ProjectService projectService;

    public PublicProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public List<PublicProjectResponse> getPublicProjects() {
        return projectService.getAllPublishedProjects()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{slug}")
    public PublicProjectResponse getPublicProjectBySlug(
            @PathVariable String slug
    ) {
        Project project = projectService.getProjectBySlug(slug);

        return toResponse(project);
    }

    private PublicProjectResponse toResponse(Project project) {
        return new PublicProjectResponse(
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
                project.getTechnologies()
                        .stream()
                        .sorted(Comparator.comparing(
                                ProjectTechnology::getDisplayOrder
                        ))
                        .map(ProjectTechnology::getTechnology)
                        .toList()
        );
    }
}
