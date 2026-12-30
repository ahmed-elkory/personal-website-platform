package com.myportfolio.profile;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class PublicProfileImageControllerTest {

    @TempDir
    Path tempDirectory;

    private MockMvc mockMvc;
    private ProfileImageStorageService profileImageStorageService;

    @BeforeEach
    void setUp() {
        profileImageStorageService = mock(ProfileImageStorageService.class);

        PublicProfileImageController controller =
                new PublicProfileImageController(
                        profileImageStorageService
                );

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .build();
    }

    @Test
    void getProfileImageShouldReturnPng() throws Exception {
        String filename =
                "123e4567-e89b-12d3-a456-426614174000.png";

        Path imageFile = tempDirectory.resolve(filename);
        byte[] imageContent = {1, 2, 3, 4};
        Files.write(imageFile, imageContent);

        when(profileImageStorageService.load(filename))
                .thenReturn(imageFile);

        mockMvc.perform(get(
                        "/api/public/profile-images/{filename}",
                        filename
                ))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_PNG))
                .andExpect(header().string(
                        "Cache-Control",
                        "public, max-age=86400"
                ))
                .andExpect(content().bytes(imageContent));

        verify(profileImageStorageService).load(filename);
    }

    @Test
    void getProfileImageShouldReturnJpeg() throws Exception {
        String filename =
                "123e4567-e89b-12d3-a456-426614174000.jpg";

        Path imageFile = tempDirectory.resolve(filename);
        byte[] imageContent = {1, 2, 3, 4};
        Files.write(imageFile, imageContent);

        when(profileImageStorageService.load(filename))
                .thenReturn(imageFile);

        mockMvc.perform(get(
                        "/api/public/profile-images/{filename}",
                        filename
                ))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_JPEG))
                .andExpect(content().bytes(imageContent));

        verify(profileImageStorageService).load(filename);
    }

    @Test
    void getProfileImageShouldReturnNotFoundForMissingFile()
            throws Exception {

        String filename =
                "123e4567-e89b-12d3-a456-426614174000.png";

        when(profileImageStorageService.load(filename))
                .thenThrow(new ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND,
                        "Profile image not found."
                ));

        mockMvc.perform(get(
                        "/api/public/profile-images/{filename}",
                        filename
                ))
                .andExpect(status().isNotFound());

        verify(profileImageStorageService).load(filename);
    }
}