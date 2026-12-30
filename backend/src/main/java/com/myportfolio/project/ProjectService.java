package com.myportfolio.project;

import com.myportfolio.project.dto.ProjectCreateUpdateRequest;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.Map;
import java.util.HashMap;

import java.net.URI;
import java.net.URISyntaxException;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    // Public: retrieve published projects only.
    @Transactional(readOnly = true)
    public List<Project> getAllPublishedProjects() {
        return projectRepository.findAllByPublishedTrueOrderByDisplayOrderAscIdAsc();
    }

    // Admin: retrieve all projects, including unpublished ones.
    @Transactional(readOnly = true)
    public List<Project> getAllProjects() {
        return projectRepository.findAllByOrderByDisplayOrderAscIdAsc();
    }

    // Admin: retrieve a project by ID.
    @Transactional(readOnly = true)
    public Project getProjectById(Long id) {
        return projectRepository.findWithTechnologiesById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Project not found with ID: " + id
                ));
    }

    // Public: retrieve a published project by slug.
    @Transactional(readOnly = true)
    public Project getProjectBySlug(String slug) {
        return projectRepository.findBySlugAndPublishedTrue(normalizeSlug(slug))
                .orElseThrow(() -> new EntityNotFoundException(
                        "Published project not found with slug: " + slug
                ));
    }

    private void validateSlugUniqueness(String slug, Long projectId) {
        boolean slugExists = projectId == null
                ? projectRepository.existsBySlug(slug)
                : projectRepository.existsBySlugAndIdNot(slug, projectId);

        if (slugExists) {
            throw new IllegalArgumentException(
                    "A project with this slug already exists: " + slug
            );
        }
    }

    private List<String> normalizeTechnologies(List<String> technologies) {
        if (technologies == null) {
            throw new IllegalArgumentException(
                    "Technologies list cannot be null."
            );
        }

        Set<String> uniqueTechnologies = new HashSet<>();
        List<String> normalized = new ArrayList<>();

        for (String technology : technologies) {
            if (technology == null || technology.isBlank()) {
                throw new IllegalArgumentException(
                        "Technology cannot be blank."
                );
            }

            String value = technology.trim();

            if (!uniqueTechnologies.add(value.toLowerCase(Locale.ROOT))) {
                throw new IllegalArgumentException(
                        "Duplicate technology: " + value
                );
            }

            normalized.add(value);
        }

        return normalized;
    }

    private void syncTechnologies(Project project, List<String> newTechnologies) {

        List<ProjectTechnology> existingTechnologies =
                new ArrayList<>(project.getTechnologies());

        existingTechnologies.sort(
                java.util.Comparator.comparing(
                        ProjectTechnology::getDisplayOrder
                )
        );

        for (int i = 0; i < newTechnologies.size(); i++) {
            String newName = newTechnologies.get(i);

            if (i < existingTechnologies.size()) {
                ProjectTechnology existing = existingTechnologies.get(i);

                existing.setTechnology(newName);
                existing.setDisplayOrder(i);

            } else {
                project.addTechnology(
                        new ProjectTechnology(newName, i)
                );
            }
        }

        for (int i = existingTechnologies.size() - 1;
             i >= newTechnologies.size(); i--) {

            project.removeTechnology(existingTechnologies.get(i));
        }
    }

    private String normalizeSlug(String slug) {
        if (slug == null || slug.isBlank()) {
            throw new IllegalArgumentException("Project slug cannot be blank.");
        }

        return slug.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeOptionalUrl(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        String normalized = value.trim();

        try {
            URI uri = new URI(normalized);

            String scheme = uri.getScheme();

            if (!uri.isAbsolute()
                    || scheme == null
                    || !(scheme.equalsIgnoreCase("http")
                    || scheme.equalsIgnoreCase("https"))
                    || uri.getHost() == null) {

                throw new IllegalArgumentException(
                        "URL must be a valid HTTP or HTTPS URL: " + normalized
                );
            }

            return normalized;

        } catch (URISyntaxException exception) {
            throw new IllegalArgumentException(
                    "Invalid URL format: " + normalized,
                    exception
            );
        }
    }

    @Transactional
    public Project createProject(ProjectCreateUpdateRequest request) {
        String slug = normalizeSlug(request.slug());

        validateSlugUniqueness(slug, null);

        List<String> technologies = normalizeTechnologies(request.technologies());

        Project project = new Project(
                request.title().trim(),
                request.titleAr(),
                slug,
                request.category(),
                request.categoryAr(),
                request.description().trim(),
                request.descriptionAr(),
                request.problemSolved(),
                request.problemSolvedAr(),
                request.architectureStrategy(),
                request.architectureStrategyAr(),
                normalizeOptionalUrl(request.repositoryUrl()),
                normalizeOptionalUrl(request.demoUrl()),
                normalizeOptionalUrl(request.imageUrl()),
                request.status(),
                request.featured(),
                request.published(),
                request.displayOrder()
        );

        for (int i = 0; i < technologies.size(); i++) {
            project.addTechnology(
                    new ProjectTechnology(technologies.get(i), i)
            );
        }

        return projectRepository.save(project);
    }


    @Transactional
    public Project updateProject(Long id, ProjectCreateUpdateRequest request) {
        Project project = getProjectById(id);

        String slug = normalizeSlug(request.slug());

        validateSlugUniqueness(slug, id);

        List<String> technologies = normalizeTechnologies(request.technologies());

        project.updateDetails(
                request.title().trim(),
                request.titleAr(),
                slug,
                request.category(),
                request.categoryAr(),
                request.description().trim(),
                request.descriptionAr(),
                request.problemSolved(),
                request.problemSolvedAr(),
                request.architectureStrategy(),
                request.architectureStrategyAr(),
                normalizeOptionalUrl(request.repositoryUrl()),
                normalizeOptionalUrl(request.demoUrl()),
                normalizeOptionalUrl(request.imageUrl()),
                request.status(),
                request.featured(),
                request.published(),
                request.displayOrder()
        );

        syncTechnologies(project, technologies);

        return project;
    }

    @Transactional
    public List<Project> reorderProjects(List<Long> projectIds) {

        if (projectIds == null) {
            throw new IllegalArgumentException(
                    "Project IDs cannot be null."
            );
        }

        // Reject null or non-positive IDs.
        if (projectIds.stream().anyMatch(
                id -> id == null || id <= 0
        )) {
            throw new IllegalArgumentException(
                    "Project IDs must be positive and cannot be null."
            );
        }

        // Reject duplicate IDs.
        Set<Long> requestedIds = new HashSet<>(projectIds);

        if (requestedIds.size() != projectIds.size()) {
            throw new IllegalArgumentException(
                    "Duplicate project IDs are not allowed."
            );
        }

        // Lock existing project rows for this transaction.
        List<Project> projects =
                projectRepository.findAllForReordering();

        // Build an ID-to-project lookup map.
        Map<Long, Project> projectsById = new HashMap<>();

        for (Project project : projects) {
            projectsById.put(project.getId(), project);
        }

        // Verify that every existing project is included exactly once.
        if (!projectsById.keySet().equals(requestedIds)) {
            throw new IllegalArgumentException(
                    "The request must contain every existing project ID exactly once."
            );
        }

// Apply the requested order.
        for (int i = 0; i < projectIds.size(); i++) {
            Project project = projectsById.get(projectIds.get(i));
            project.changeDisplayOrder(i);
        }

        // Return the persisted order with technologies loaded.
        return projectRepository.findAllByOrderByDisplayOrderAscIdAsc();
    }


    @Transactional
    public void deleteProject(Long id) {
        Project project = getProjectById(id);
        projectRepository.delete(project);
    }



}