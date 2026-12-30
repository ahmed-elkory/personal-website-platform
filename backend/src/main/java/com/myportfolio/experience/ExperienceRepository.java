package com.myportfolio.experience;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExperienceRepository extends JpaRepository<Experience, Long> {

    @EntityGraph(attributePaths = "technologies")
    List<Experience> findAllByOrderByDisplayOrderAscIdAsc();

    @EntityGraph(attributePaths = "technologies")
    Optional<Experience> findWithTechnologiesById(Long id);
}