package com.myportfolio.experience;

import com.myportfolio.experience.dto.AdminExperienceResponse;
import com.myportfolio.experience.dto.ExperienceCreateUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/admin/experiences")
public class AdminExperienceController {

    private final ExperienceService experienceService;

    public AdminExperienceController(ExperienceService experienceService) {
        this.experienceService = experienceService;
    }

    @GetMapping
    public List<AdminExperienceResponse> getAllExperiences() {
        return experienceService.getAllExperiences()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public AdminExperienceResponse getExperienceById(
            @PathVariable Long id
    ) {
        return toResponse(experienceService.getExperienceById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminExperienceResponse createExperience(
            @Valid @RequestBody ExperienceCreateUpdateRequest request
    ) {
        Experience experience =
                experienceService.createExperience(request);

        return toResponse(experience);
    }

    @PutMapping("/{id}")
    public AdminExperienceResponse updateExperience(
            @PathVariable Long id,
            @Valid @RequestBody ExperienceCreateUpdateRequest request
    ) {
        Experience experience =
                experienceService.updateExperience(id, request);

        return toResponse(experience);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExperience(@PathVariable Long id) {
        experienceService.deleteExperience(id);
    }

    private AdminExperienceResponse toResponse(Experience experience) {
        return new AdminExperienceResponse(
                experience.getId(),
                experience.getTitleEn(),
                experience.getTitleAr(),
                experience.getCompanyEn(),
                experience.getCompanyAr(),
                experience.getCompanyUrl(),
                experience.getStartDate(),
                experience.getEndDate(),
                experience.isCurrent(),
                experience.getAchievementsEn(),
                experience.getAchievementsAr(),
                experience.getDisplayOrder(),
                experience.getTechnologies()
                        .stream()
                        .sorted(Comparator.comparing(
                                ExperienceTechnology::getDisplayOrder
                        ))
                        .map(ExperienceTechnology::getTechnology)
                        .toList()
        );
    }
}
