package com.myportfolio.profile;

import com.myportfolio.profile.dto.AdminProfileResponse;
import com.myportfolio.profile.dto.ProfileUpdateRequest;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/profile")
public class AdminProfileController {

    private static final Logger log =
            LoggerFactory.getLogger(AdminProfileController.class);

    private final ProfileService profileService;
    private final ResumeStorageService resumeStorageService;
    private final ProfileImageStorageService profileImageStorageService;

    public AdminProfileController(
            ProfileService profileService,
            ResumeStorageService resumeStorageService,
            ProfileImageStorageService profileImageStorageService
    ) {
        this.profileService = profileService;
        this.resumeStorageService = resumeStorageService;
        this.profileImageStorageService = profileImageStorageService;
    }

    @GetMapping
    public AdminProfileResponse getProfile() {
        return toResponse(profileService.getProfile());
    }

    @PutMapping
    public AdminProfileResponse updateProfile(
            @Valid @RequestBody ProfileUpdateRequest request
    ) {
        return toResponse(profileService.updateProfile(request));
    }

    @PostMapping(
            value = "/resume",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public AdminProfileResponse uploadResume(
            @RequestParam("file") MultipartFile file
    ) {
        String previousPath =
                profileService.getProfile().getResumeFilePath();

        String newPath = resumeStorageService.store(file);

        Profile updatedProfile;

        try {
            updatedProfile =
                    profileService.updateResumeFilePath(newPath);
        } catch (RuntimeException exception) {
            deleteNewResume(newPath);
            throw exception;
        }

        deletePreviousResume(previousPath, newPath);

        return toResponse(updatedProfile);
    }

    @PostMapping(
            value = "/image",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public AdminProfileResponse uploadProfileImage(
            @RequestParam("file") MultipartFile file
    ) {
        String previousPath =
                profileService.getProfile().getProfileImagePath();

        String newPath = profileImageStorageService.store(file);

        Profile updatedProfile;

        try {
            updatedProfile =
                    profileService.updateProfileImagePath(newPath);
        } catch (RuntimeException exception) {
            deleteNewProfileImage(newPath);
            throw exception;
        }

        deletePreviousProfileImage(previousPath, newPath);

        return toResponse(updatedProfile);
    }

    private void deleteNewResume(String path) {
        try {
            resumeStorageService.delete(path);
        } catch (RuntimeException cleanupException) {
            log.warn("Failed to clean up newly uploaded resume: {}", path,
                    cleanupException);
        }
    }

    private void deletePreviousResume(String previousPath, String newPath) {
        if (previousPath == null || previousPath.equals(newPath)) {
            return;
        }

        try {
            resumeStorageService.delete(previousPath);
        } catch (RuntimeException cleanupException) {
            log.warn("Failed to delete previous resume: {}", previousPath,
                    cleanupException);
        }
    }

    private void deleteNewProfileImage(String path) {
        try {
            profileImageStorageService.delete(path);
        } catch (RuntimeException cleanupException) {
            log.warn("Failed to clean up newly uploaded profile image: {}",
                    path, cleanupException);
        }
    }

    private void deletePreviousProfileImage(
            String previousPath,
            String newPath
    ) {
        if (previousPath == null || previousPath.equals(newPath)) {
            return;
        }

        try {
            profileImageStorageService.delete(previousPath);
        } catch (RuntimeException cleanupException) {
            log.warn("Failed to delete previous profile image: {}",
                    previousPath, cleanupException);
        }
    }

    private AdminProfileResponse toResponse(Profile profile) {
        return new AdminProfileResponse(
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