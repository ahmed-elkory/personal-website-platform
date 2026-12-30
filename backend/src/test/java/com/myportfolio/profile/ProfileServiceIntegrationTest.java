package com.myportfolio.profile;

import com.myportfolio.profile.dto.ProfileUpdateRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ProfileServiceIntegrationTest {

    @Autowired
    private ProfileService profileService;

    @Test
    void shouldUpdateExistingProfile() {

        // Arrange
        ProfileUpdateRequest request = new ProfileUpdateRequest(
                "Jane Developer",
                "ليلى منصور",
                null,
                null,
                "Software Engineer",
                "مهندس برمجيات",
                "Building software solutions.",
                null,
                null,
                null,
                null,
                null,
                "View Projects",
                null,
                "#projects",
                "Download CV",
                null,
                "/cv/resume.pdf",
                "/images/profile/default-avatar.svg"
        );

        // Act
        Profile updatedProfile = profileService.updateProfile(request);

        // Assert
        assertNotNull(updatedProfile);
        assertEquals("Jane Developer", updatedProfile.getFullNameEn());
        assertEquals("ليلى منصور", updatedProfile.getFullNameAr());
        assertEquals("Software Engineer", updatedProfile.getHeadlineEn());
        assertEquals("مهندس برمجيات", updatedProfile.getHeadlineAr());
        assertEquals("Building software solutions.", updatedProfile.getBioEn());
        assertEquals("/cv/resume.pdf", updatedProfile.getResumeFilePath());
        assertEquals("/images/profile/default-avatar.svg", updatedProfile.getProfileImagePath());
        assertEquals((byte) 1, updatedProfile.getSingletonId());
    }


    @Test
    void shouldPreserveArabicFieldsWhenUpdatingEnglishFields() {
        // Arrange
        Profile before = profileService.getProfile();

        ProfileUpdateRequest request = new ProfileUpdateRequest(
                "Updated English Name",
                null,
                null,
                null,
                "Updated English Headline",
                null,
                "Updated English Bio",
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
        );

        // Act
        Profile updated = profileService.updateProfile(request);

        // Assert
        assertEquals("Updated English Name", updated.getFullNameEn());
        assertEquals("Updated English Headline", updated.getHeadlineEn());
        assertEquals("Updated English Bio", updated.getBioEn());

        assertEquals(before.getFullNameAr(), updated.getFullNameAr());
        assertEquals(before.getHeadlineAr(), updated.getHeadlineAr());
        assertEquals(before.getBioAr(), updated.getBioAr());
    }

    @Test
    void shouldPreserveEnglishFieldsWhenUpdatingArabicFields() {
        // Arrange
        Profile before = profileService.getProfile();

        ProfileUpdateRequest request = new ProfileUpdateRequest(
                before.getFullNameEn(),
                "اسم عربي جديد",
                null,
                null,
                before.getHeadlineEn(),
                "عنوان عربي جديد",
                before.getBioEn(),
                "نبذة عربية جديدة",
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
        );

        // Act
        Profile updated = profileService.updateProfile(request);

        // Assert
        assertEquals(before.getFullNameEn(), updated.getFullNameEn());
        assertEquals(before.getHeadlineEn(), updated.getHeadlineEn());
        assertEquals(before.getBioEn(), updated.getBioEn());

        assertEquals("اسم عربي جديد", updated.getFullNameAr());
        assertEquals("عنوان عربي جديد", updated.getHeadlineAr());
        assertEquals("نبذة عربية جديدة", updated.getBioAr());
    }

    @Test
    void shouldClearOptionalFieldsWhenRequestContainsEmptyStrings() {
        // Arrange
        ProfileUpdateRequest request = new ProfileUpdateRequest(
                profileService.getProfile().getFullNameEn(),
                null,
                null,
                null,
                profileService.getProfile().getHeadlineEn(),
                null,
                "",
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null,
                null
        );

        // Act
        Profile updated = profileService.updateProfile(request);

        // Assert
        assertEquals("", updated.getBioEn());
    }
}