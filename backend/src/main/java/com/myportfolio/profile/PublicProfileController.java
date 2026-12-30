package com.myportfolio.profile;

import com.myportfolio.profile.dto.PublicProfileResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/profile")
public class PublicProfileController {

    private final ProfileService profileService;

    public PublicProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping
    public PublicProfileResponse getPublicProfile() {

        Profile profile = profileService.getProfile();

        return new PublicProfileResponse(
                profile.getFullNameEn(),
                profile.getFullNameAr(),

                profile.getEyebrowEn(),
                profile.getEyebrowAr(),

                profile.getHeadlineEn(),
                profile.getHeadlineAr(),

                profile.getBioEn(),
                profile.getBioAr(),

                profile.getEditorialHeadlineEn(),
                profile.getEditorialHeadlineAr(),

                profile.getPhilosophyEn(),
                profile.getPhilosophyAr(),

                profile.getPrimaryCtaLabelEn(),
                profile.getPrimaryCtaLabelAr(),
                profile.getPrimaryCtaTarget(),

                profile.getResumeLabelEn(),
                profile.getResumeLabelAr(),
                profile.getResumeFilePath(),

                profile.getProfileImagePath()
        );
    }
}