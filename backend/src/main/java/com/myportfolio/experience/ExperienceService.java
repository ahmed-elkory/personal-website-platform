package com.myportfolio.experience;

import com.myportfolio.experience.dto.ExperienceCreateUpdateRequest;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class ExperienceService {

    private final ExperienceRepository experienceRepository;

    public ExperienceService(ExperienceRepository experienceRepository) {
        this.experienceRepository = experienceRepository;
    }

    // Retrieve all experiences in display order
    @Transactional(readOnly = true)
    public List<Experience> getAllExperiences() {
        return experienceRepository.findAllByOrderByDisplayOrderAscIdAsc();
    }

    // Retrieve one experience by ID
    @Transactional(readOnly = true)
    public Experience getExperienceById(Long id) {
        return experienceRepository.findWithTechnologiesById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Experience not found with ID: " + id
                        )
                );
    }

    // Create a new experience
    @Transactional
    public Experience createExperience(ExperienceCreateUpdateRequest request) {

        validateRequest(request);
        String endDate = validateAndNormalizeEndDate(request);

        List<String> technologies =
                normalizeTechnologies(request.technologies());

        Experience experience = new Experience(
                request.titleEn(),
                request.titleAr(),
                request.companyEn(),
                request.companyAr(),
                request.companyUrl(),
                request.startDate(),
                endDate,
                request.current(),
                request.achievementsEn(),
                request.achievementsAr(),
                request.displayOrder()
        );

        synchronizeTechnologies(experience, technologies);

        return experienceRepository.save(experience);
    }

    // Update an existing experience
    @Transactional
    public Experience updateExperience(
            Long id,
            ExperienceCreateUpdateRequest request
    ) {

        validateRequest(request);
        String endDate = validateAndNormalizeEndDate(request);

        List<String> technologies =
                normalizeTechnologies(request.technologies());

        Experience experience = getExperienceById(id);

        experience.updateDetails(
                request.titleEn(),
                request.titleAr(),
                request.companyEn(),
                request.companyAr(),
                request.companyUrl(),
                request.startDate(),
                endDate,
                request.current(),
                request.achievementsEn(),
                request.achievementsAr(),
                request.displayOrder()
        );

        synchronizeTechnologies(experience, technologies);

        return experience;
    }

    // Delete an experience
    @Transactional
    public void deleteExperience(Long id) {
        Experience experience = getExperienceById(id);
        experienceRepository.delete(experience);
    }

    // Validate the request
    private void validateRequest(ExperienceCreateUpdateRequest request) {
        if (request == null) {
            throw new IllegalArgumentException(
                    "Experience request cannot be null"
            );
        }
    }

    // Keep current-position status consistent with the end date
    private String validateAndNormalizeEndDate(
            ExperienceCreateUpdateRequest request
    ) {
        String endDate = request.endDate();

        if (endDate != null) {
            endDate = endDate.trim();

            if (endDate.isEmpty()) {
                endDate = null;
            }
        }

        if (request.current() && endDate != null) {
            throw new IllegalArgumentException(
                    "A current experience cannot have an end date"
            );
        }

        if (!request.current() && endDate == null) {
            throw new IllegalArgumentException(
                    "An end date is required for a completed experience"
            );
        }

        return endDate;
    }

    // Normalize technology names and prevent duplicates
    private List<String> normalizeTechnologies(List<String> technologies) {

        if (technologies == null) {
            throw new IllegalArgumentException(
                    "Technology list cannot be null"
            );
        }

        Set<String> uniqueTechnologies = new HashSet<>();
        List<String> normalizedTechnologies = new ArrayList<>();

        for (String technology : technologies) {

            if (technology == null || technology.isBlank()) {
                throw new IllegalArgumentException(
                        "Technology name cannot be blank"
                );
            }

            String normalized = technology.trim();
            String comparisonKey = normalized.toLowerCase(Locale.ROOT);

            if (!uniqueTechnologies.add(comparisonKey)) {
                throw new IllegalArgumentException(
                        "Duplicate technology: " + normalized
                );
            }

            normalizedTechnologies.add(normalized);
        }

        return normalizedTechnologies;
    }

    // Synchronize technology relationships
    private void synchronizeTechnologies(
            Experience experience,
            List<String> requestedTechnologies
    ) {

        Map<String, ExperienceTechnology> existingTechnologies =
                new LinkedHashMap<>();

        for (ExperienceTechnology technology : experience.getTechnologies()) {

            String key = technology.getTechnology()
                    .trim()
                    .toLowerCase(Locale.ROOT);

            existingTechnologies.put(key, technology);
        }

        for (int i = 0; i < requestedTechnologies.size(); i++) {

            String technologyName = requestedTechnologies.get(i);

            String key = technologyName.toLowerCase(Locale.ROOT);

            ExperienceTechnology existing =
                    existingTechnologies.remove(key);

            if (existing != null) {

                existing.setTechnology(technologyName);
                existing.setDisplayOrder(i);

            } else {

                experience.addTechnology(
                        new ExperienceTechnology(technologyName, i)
                );
            }
        }

        // Remove technologies no longer included in the request
        for (ExperienceTechnology technology :
                existingTechnologies.values()) {

            experience.removeTechnology(technology);
        }
    }
}