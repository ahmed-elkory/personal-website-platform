package com.myportfolio.profile;

import com.myportfolio.profile.dto.ProfileUpdateRequest;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.function.Consumer;

@Service
public class ProfileService {

    private static final byte PROFILE_SINGLETON_ID = 1;

    private final ProfileRepository profileRepository;

    public ProfileService(ProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    @Transactional(readOnly = true)
    public Profile getProfile() {
        return profileRepository.findBySingletonId(PROFILE_SINGLETON_ID)
                .orElseThrow(() ->
                        new EntityNotFoundException("Profile not found"));
    }

    @Transactional
    public Profile updateResumeFilePath(String resumeFilePath) {
        Profile profile = getProfile();
        profile.setResumeFilePath(resumeFilePath);
        return profile;
    }

    @Transactional
    public Profile updateProfileImagePath(String profileImagePath) {
        Profile profile = getProfile();
        profile.setProfileImagePath(profileImagePath);
        return profile;
    }

    @Transactional
    public Profile updateProfile(ProfileUpdateRequest request) {

        Profile profile = profileRepository
                .findBySingletonId(PROFILE_SINGLETON_ID)
                .orElseThrow(() ->
                        new EntityNotFoundException("Profile not found"));

        updateIfPresent(request.fullNameEn(), profile::setFullNameEn);
        updateIfPresent(request.fullNameAr(), profile::setFullNameAr);

        updateIfPresent(request.eyebrowEn(), profile::setEyebrowEn);
        updateIfPresent(request.eyebrowAr(), profile::setEyebrowAr);

        updateIfPresent(request.headlineEn(), profile::setHeadlineEn);
        updateIfPresent(request.headlineAr(), profile::setHeadlineAr);

        updateIfPresent(request.bioEn(), profile::setBioEn);
        updateIfPresent(request.bioAr(), profile::setBioAr);

        updateIfPresent(
                request.editorialHeadlineEn(),
                profile::setEditorialHeadlineEn
        );
        updateIfPresent(
                request.editorialHeadlineAr(),
                profile::setEditorialHeadlineAr
        );

        updateIfPresent(request.philosophyEn(), profile::setPhilosophyEn);
        updateIfPresent(request.philosophyAr(), profile::setPhilosophyAr);

        updateIfPresent(
                request.primaryCtaLabelEn(),
                profile::setPrimaryCtaLabelEn
        );
        updateIfPresent(
                request.primaryCtaLabelAr(),
                profile::setPrimaryCtaLabelAr
        );
        updateIfPresent(
                request.primaryCtaTarget(),
                profile::setPrimaryCtaTarget
        );

        updateIfPresent(request.resumeLabelEn(), profile::setResumeLabelEn);
        updateIfPresent(request.resumeLabelAr(), profile::setResumeLabelAr);
        updateIfPresent(request.resumeFilePath(), profile::setResumeFilePath);

        updateIfPresent(
                request.profileImagePath(),
                profile::setProfileImagePath
        );

        return profile;
    }

    private void updateIfPresent(
            String value,
            Consumer<String> setter
    ) {
        if (value != null) {
            setter.accept(value);
        }
    }
}