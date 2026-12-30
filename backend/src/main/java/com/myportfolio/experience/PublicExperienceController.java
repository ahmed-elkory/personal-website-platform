package com.myportfolio.experience;

import com.myportfolio.experience.dto.PublicExperienceResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/public/experience")
public class PublicExperienceController {

    private final ExperienceService experienceService;

    public PublicExperienceController(ExperienceService experienceService) {
        this.experienceService = experienceService;
    }

    @GetMapping
    public List<PublicExperienceResponse> getPublicExperiences() {

        return experienceService.getAllExperiences()
                .stream()
                .map(experience -> new PublicExperienceResponse(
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

                        experience.getTechnologies()
                                .stream()
                                .sorted(Comparator.comparing(
                                        ExperienceTechnology::getDisplayOrder
                                ))
                                .map(ExperienceTechnology::getTechnology)
                                .toList()
                ))
                .toList();
    }
}