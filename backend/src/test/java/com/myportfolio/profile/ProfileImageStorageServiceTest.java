package com.myportfolio.profile;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class ProfileImageStorageServiceTest {

    @TempDir
    Path tempDirectory;

    private ProfileImageStorageService storageService;

    @BeforeEach
    void setUp() {
        storageService = new ProfileImageStorageService(
                tempDirectory.toString()
        );
    }

    @Test
    void storeShouldSaveValidPngAndReturnPublicPath() throws IOException {
        byte[] content = createPngImage();

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.png",
                "image/png",
                content
        );

        String result = storageService.store(file);

        assertTrue(result.startsWith("/api/public/profile-images/"));
        assertTrue(result.endsWith(".png"));

        String filename = result.substring(
                result.lastIndexOf("/") + 1
        );

        Path storedFile = storageService.load(filename);

        assertTrue(Files.exists(storedFile));
        assertArrayEquals(content, Files.readAllBytes(storedFile));
    }

    @Test
    void storeShouldRejectEmptyFile() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.png",
                "image/png",
                new byte[0]
        );

        assertThrows(
                ResponseStatusException.class,
                () -> storageService.store(file)
        );
    }

    @Test
    void storeShouldRejectInvalidImage() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.png",
                "image/png",
                "This is not an image".getBytes()
        );

        assertThrows(
                ResponseStatusException.class,
                () -> storageService.store(file)
        );
    }

    @Test
    void storeShouldRejectMismatchedImageContentType() throws IOException {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.jpg",
                "image/jpeg",
                createPngImage()
        );

        assertThrows(
                ResponseStatusException.class,
                () -> storageService.store(file)
        );
    }

    @Test
    void storeShouldRejectUnsupportedImageFormat() throws IOException {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.gif",
                "image/gif",
                createPngImage()
        );

        assertThrows(
                ResponseStatusException.class,
                () -> storageService.store(file)
        );
    }

    @Test
    void storeShouldRejectFilesLargerThanFiveMegabytes() {
        byte[] content = new byte[5 * 1024 * 1024 + 1];

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.png",
                "image/png",
                content
        );

        assertThrows(
                ResponseStatusException.class,
                () -> storageService.store(file)
        );
    }

    @Test
    void loadShouldRejectInvalidFilename() {
        assertThrows(
                ResponseStatusException.class,
                () -> storageService.load("../profile.png")
        );
    }

    @Test
    void loadShouldRejectMissingFile() {
        assertThrows(
                ResponseStatusException.class,
                () -> storageService.load(
                        "123e4567-e89b-12d3-a456-426614174000.png"
                )
        );
    }

    private byte[] createPngImage() throws IOException {
        BufferedImage image = new BufferedImage(
                10,
                10,
                BufferedImage.TYPE_INT_RGB
        );

        ByteArrayOutputStream output = new ByteArrayOutputStream();

        ImageIO.write(image, "png", output);

        return output.toByteArray();
    }

    @Test
    void deleteShouldRemoveExistingManagedFile() throws IOException {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.png",
                "image/png",
                createPngImage()
        );

        String publicPath = storageService.store(file);

        String filename = publicPath.substring(
                publicPath.lastIndexOf("/") + 1
        );

        Path storedFile = storageService.load(filename);
        assertTrue(Files.exists(storedFile));

        storageService.delete(publicPath);

        assertFalse(Files.exists(storedFile));
    }

    @Test
    void deleteShouldHandleMissingFile() {
        String publicPath =
                "/api/public/profile-images/123e4567-e89b-12d3-a456-426614174000.png";

        assertDoesNotThrow(() -> storageService.delete(publicPath));
    }

    @Test
    void deleteShouldIgnoreUnmanagedPath() throws IOException {
        Path unrelatedFile = tempDirectory.resolve("important.txt");
        Files.writeString(unrelatedFile, "Keep this file");

        storageService.delete("/somewhere/important.txt");

        assertTrue(Files.exists(unrelatedFile));
        assertEquals("Keep this file", Files.readString(unrelatedFile));
    }
}