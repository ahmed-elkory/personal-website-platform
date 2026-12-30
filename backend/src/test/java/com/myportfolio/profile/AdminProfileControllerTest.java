package com.myportfolio.profile;

import com.myportfolio.profile.dto.ProfileUpdateRequest;
import jakarta.validation.Validation;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.SpringValidatorAdapter;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.assertThrows;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminProfileControllerTest {

    private MockMvc mockMvc;
    private ProfileService profileService;
    private ObjectMapper objectMapper;
    private ValidatorFactory validatorFactory;
    private ResumeStorageService resumeStorageService;
    private ProfileImageStorageService profileImageStorageService;

    @BeforeEach
    void setUp() {
        profileService = mock(ProfileService.class);
        objectMapper = new ObjectMapper();
        validatorFactory = Validation.buildDefaultValidatorFactory();
        resumeStorageService = mock(ResumeStorageService.class);
        profileImageStorageService = mock(ProfileImageStorageService.class);

        AdminProfileController controller =
                new AdminProfileController(
                        profileService,
                        resumeStorageService,
                        profileImageStorageService
                );

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .setValidator(
                        new SpringValidatorAdapter(
                                validatorFactory.getValidator()
                        )
                )
                .build();
    }

    @AfterEach
    void tearDown() {
        validatorFactory.close();
    }

    @Test
    void getProfileShouldReturnAllProfileFields() throws Exception {
        Profile profile = createProfile();

        when(profileService.getProfile()).thenReturn(profile);

        mockMvc.perform(get("/api/admin/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullNameEn").value("Jane Developer"))
                .andExpect(jsonPath("$.fullNameAr").value("ليلى منصور"))
                .andExpect(jsonPath("$.eyebrowEn").value("Software Engineer"))
                .andExpect(jsonPath("$.headlineEn").value("Software Engineer"))
                .andExpect(jsonPath("$.headlineAr").value("مهندسة برمجيات"))
                .andExpect(jsonPath("$.bioEn").value("Building software solutions."))
                .andExpect(jsonPath("$.bioAr").value("نبذة تعريفية باللغة العربية"))
                .andExpect(jsonPath("$.editorialHeadlineEn").value("My philosophy"))
                .andExpect(jsonPath("$.philosophyEn").value("Build with purpose."))
                .andExpect(jsonPath("$.primaryCtaLabelEn").value("View Projects"))
                .andExpect(jsonPath("$.primaryCtaLabelAr").value("عرض المشاريع"))
                .andExpect(jsonPath("$.primaryCtaTarget").value("#projects"))
                .andExpect(jsonPath("$.resumeLabelEn").value("Download CV"))
                .andExpect(jsonPath("$.resumeLabelAr").value("تحميل السيرة الذاتية"))
                .andExpect(jsonPath("$.resumeFilePath").value("/cv/resume.pdf"))
                .andExpect(jsonPath("$.profileImagePath")
                        .value("/images/profile/default-avatar.svg"));

        verify(profileService).getProfile();
    }

    @Test
    void updateProfileShouldReturnUpdatedProfile() throws Exception {
        Profile profile = createProfile();

        when(profileService.updateProfile(
                any(ProfileUpdateRequest.class)
        )).thenReturn(profile);

        mockMvc.perform(put("/api/admin/profile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validRequest())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullNameEn").value("Jane Developer"))
                .andExpect(jsonPath("$.headlineEn").value("Software Engineer"))
                .andExpect(jsonPath("$.headlineAr").value("مهندسة برمجيات"))
                .andExpect(jsonPath("$.bioEn")
                        .value("Building software solutions."))
                .andExpect(jsonPath("$.primaryCtaTarget").value("#projects"))
                .andExpect(jsonPath("$.resumeFilePath")
                        .value("/cv/resume.pdf"));

        verify(profileService).updateProfile(
                any(ProfileUpdateRequest.class)
        );
    }

    @Test
    void updateProfileShouldRejectBlankEnglishName() throws Exception {
        ProfileUpdateRequest request = new ProfileUpdateRequest(
                " ",
                null,
                null,
                null,
                "Software Engineer",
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
                null,
                null,
                null
        );

        mockMvc.perform(put("/api/admin/profile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(profileService);
    }

    @Test
    void updateProfileShouldRejectBlankEnglishHeadline() throws Exception {
        ProfileUpdateRequest request = new ProfileUpdateRequest(
                "Jane Developer",
                null,
                null,
                null,
                " ",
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
                null,
                null,
                null
        );

        mockMvc.perform(put("/api/admin/profile")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(profileService);
    }

    @Test
    void uploadResumeShouldStoreFileAndUpdateProfile() throws Exception {
        Profile profile = createProfile();

        String resumePath =
                "/api/public/resume/123e4567-e89b-12d3-a456-426614174000.pdf";

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                MediaType.APPLICATION_PDF_VALUE,
                "%PDF-1.7 test content".getBytes()
        );

        when(resumeStorageService.store(any(MultipartFile.class)))
                .thenReturn(resumePath);

        when(profileService.updateResumeFilePath(resumePath))
                .thenReturn(profile);

        when(profileService.getProfile()).thenReturn(profile);

        mockMvc.perform(multipart("/api/admin/profile/resume")
                        .file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resumeFilePath")
                        .value("/cv/resume.pdf"));

        verify(resumeStorageService).store(any(MultipartFile.class));
        verify(profileService).updateResumeFilePath(resumePath);
    }

    @Test
    void uploadProfileImageShouldStoreFileAndUpdateProfile() throws Exception {
        Profile profile = createProfile();

        String imagePath =
                "/api/public/profile-images/123e4567-e89b-12d3-a456-426614174000.jpg";

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.jpg",
                MediaType.IMAGE_JPEG_VALUE,
                new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF}
        );

        when(profileService.getProfile()).thenReturn(profile);

        when(profileImageStorageService.store(any(MultipartFile.class)))
                .thenReturn(imagePath);

        when(profileService.updateProfileImagePath(imagePath))
                .thenReturn(profile);

        mockMvc.perform(multipart("/api/admin/profile/image")
                        .file(file))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.profileImagePath")
                        .value("/images/profile/default-avatar.svg"));

        verify(profileImageStorageService).store(any(MultipartFile.class));
        verify(profileService).updateProfileImagePath(imagePath);
    }

    private Profile createProfile() {
        Profile profile = mock(Profile.class);

        when(profile.getFullNameEn()).thenReturn("Jane Developer");
        when(profile.getFullNameAr()).thenReturn("ليلى منصور");

        when(profile.getEyebrowEn()).thenReturn("Software Engineer");
        when(profile.getEyebrowAr()).thenReturn("مهندسة برمجيات");

        when(profile.getHeadlineEn()).thenReturn("Software Engineer");
        when(profile.getHeadlineAr()).thenReturn("مهندسة برمجيات");

        when(profile.getBioEn()).thenReturn("Building software solutions.");
        when(profile.getBioAr()).thenReturn("نبذة تعريفية باللغة العربية");

        when(profile.getEditorialHeadlineEn()).thenReturn("My philosophy");
        when(profile.getEditorialHeadlineAr()).thenReturn("فلسفتي");

        when(profile.getPhilosophyEn()).thenReturn("Build with purpose.");
        when(profile.getPhilosophyAr()).thenReturn("البناء بهدف واضح");

        when(profile.getPrimaryCtaLabelEn()).thenReturn("View Projects");
        when(profile.getPrimaryCtaLabelAr()).thenReturn("عرض المشاريع");
        when(profile.getPrimaryCtaTarget()).thenReturn("#projects");

        when(profile.getResumeLabelEn()).thenReturn("Download CV");
        when(profile.getResumeLabelAr()).thenReturn("تحميل السيرة الذاتية");
        when(profile.getResumeFilePath()).thenReturn("/cv/resume.pdf");

        when(profile.getProfileImagePath())
                .thenReturn("/images/profile/default-avatar.svg");

        return profile;
    }

    private ProfileUpdateRequest validRequest() {
        return new ProfileUpdateRequest(
                "Jane Developer",
                "ليلى منصور",
                "Software Engineer",
                "مهندسة برمجيات",
                "Software Engineer",
                "مهندسة برمجيات",
                "Building software solutions.",
                "نبذة تعريفية باللغة العربية",
                "My philosophy",
                "فلسفتي",
                "Build with purpose.",
                "البناء بهدف واضح",
                "View Projects",
                "عرض المشاريع",
                "#projects",
                "Download CV",
                "تحميل السيرة الذاتية",
                "/cv/resume.pdf",
                "/images/profile/default-avatar.svg"
        );
    }

    @Test
    void uploadResumeShouldDeletePreviousFileAfterSuccessfulUpdate()
            throws Exception {

        Profile currentProfile = createProfile();
        Profile updatedProfile = createProfile();

        String oldPath =
                "/api/public/resume/123e4567-e89b-12d3-a456-426614174001.pdf";

        String newPath =
                "/api/public/resume/123e4567-e89b-12d3-a456-426614174002.pdf";

        when(currentProfile.getResumeFilePath()).thenReturn(oldPath);
        when(profileService.getProfile()).thenReturn(currentProfile);

        when(resumeStorageService.store(any(MultipartFile.class)))
                .thenReturn(newPath);

        when(profileService.updateResumeFilePath(newPath))
                .thenReturn(updatedProfile);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                MediaType.APPLICATION_PDF_VALUE,
                "%PDF-1.7 test content".getBytes()
        );

        mockMvc.perform(multipart("/api/admin/profile/resume")
                        .file(file))
                .andExpect(status().isOk());

        verify(profileService).updateResumeFilePath(newPath);
        verify(resumeStorageService).delete(oldPath);
        verify(resumeStorageService, never()).delete(newPath);
    }


    @Test
    void uploadResumeShouldDeleteNewFileWhenDatabaseUpdateFails()
            throws Exception {



        Profile currentProfile = createProfile();

        String oldPath =
                "/api/public/resume/123e4567-e89b-12d3-a456-426614174001.pdf";

        String newPath =
                "/api/public/resume/123e4567-e89b-12d3-a456-426614174002.pdf";

        when(currentProfile.getResumeFilePath()).thenReturn(oldPath);
        when(profileService.getProfile()).thenReturn(currentProfile);



        when(resumeStorageService.store(any(MultipartFile.class)))
                .thenReturn(newPath);

        when(profileService.updateResumeFilePath(newPath))
                .thenThrow(new IllegalStateException("Database update failed"));

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                MediaType.APPLICATION_PDF_VALUE,
                "%PDF-1.7 test content".getBytes()
        );

        assertThrows(
                jakarta.servlet.ServletException.class,
                () -> mockMvc.perform(
                        multipart("/api/admin/profile/resume")
                                .file(file)
                )
        );

        verify(resumeStorageService).delete(newPath);
        verify(resumeStorageService, never()).delete(oldPath);
    }


    @Test
    void uploadProfileImageShouldDeletePreviousFileAfterSuccessfulUpdate()
            throws Exception {

        Profile currentProfile = createProfile();
        Profile updatedProfile = createProfile();

        String oldPath =
                "/api/public/profile-images/123e4567-e89b-12d3-a456-426614174001.jpg";
        String newPath =
                "/api/public/profile-images/123e4567-e89b-12d3-a456-426614174002.jpg";

        when(currentProfile.getProfileImagePath()).thenReturn(oldPath);
        when(profileService.getProfile()).thenReturn(currentProfile);
        when(profileImageStorageService.store(any(MultipartFile.class)))
                .thenReturn(newPath);
        when(profileService.updateProfileImagePath(newPath))
                .thenReturn(updatedProfile);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.jpg",
                MediaType.IMAGE_JPEG_VALUE,
                new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF}
        );

        mockMvc.perform(multipart("/api/admin/profile/image").file(file))
                .andExpect(status().isOk());

        verify(profileService).updateProfileImagePath(newPath);
        verify(profileImageStorageService).delete(oldPath);
        verify(profileImageStorageService, never()).delete(newPath);
    }

    @Test
    void uploadProfileImageShouldDeleteNewFileWhenDatabaseUpdateFails()
            throws Exception {

        Profile currentProfile = createProfile();

        String oldPath =
                "/api/public/profile-images/123e4567-e89b-12d3-a456-426614174001.jpg";
        String newPath =
                "/api/public/profile-images/123e4567-e89b-12d3-a456-426614174002.jpg";

        when(currentProfile.getProfileImagePath()).thenReturn(oldPath);
        when(profileService.getProfile()).thenReturn(currentProfile);
        when(profileImageStorageService.store(any(MultipartFile.class)))
                .thenReturn(newPath);
        when(profileService.updateProfileImagePath(newPath))
                .thenThrow(new IllegalStateException("Database update failed"));

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.jpg",
                MediaType.IMAGE_JPEG_VALUE,
                new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF}
        );

        assertThrows(
                jakarta.servlet.ServletException.class,
                () -> mockMvc.perform(
                        multipart("/api/admin/profile/image").file(file)
                )
        );

        verify(profileImageStorageService).delete(newPath);
        verify(profileImageStorageService, never()).delete(oldPath);
    }
}
