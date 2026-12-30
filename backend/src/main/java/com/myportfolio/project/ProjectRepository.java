package com.myportfolio.project;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;


public interface ProjectRepository extends JpaRepository<Project, Long> {

    // Public: retrieve published projects only.
    @EntityGraph(attributePaths = "technologies")
    List<Project> findAllByPublishedTrueOrderByDisplayOrderAscIdAsc();

    // Admin: retrieve all projects, including unpublished ones.
    @EntityGraph(attributePaths = "technologies")
    List<Project> findAllByOrderByDisplayOrderAscIdAsc();

    // Public: retrieve a published project by its slug.
    @EntityGraph(attributePaths = "technologies")
    Optional<Project> findBySlugAndPublishedTrue(String slug);

    // Admin: retrieve a project by ID with its technologies.
    @EntityGraph(attributePaths = "technologies")
    Optional<Project> findWithTechnologiesById(Long id);

    // Check slug uniqueness when creating or updating.
    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    // Admin: retrieve all projects with write locks for safe reordering.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT project FROM Project project")
    List<Project> findAllForReordering();
}