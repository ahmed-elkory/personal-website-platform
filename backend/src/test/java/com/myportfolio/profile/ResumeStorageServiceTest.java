package com.myportfolio.profile;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class ResumeStorageServiceTest {

    @TempDir
    Path tempDirectory;

    private ResumeStorageService storageService;

    @BeforeEach
    void setUp() {
        storageService = new ResumeStorageService(
                tempDirectory.toString()
        );
    }

    @Test
    void storeShouldSaveValidPdfAndReturnPublicPath() throws IOException {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "%PDF-1.7 test content".getBytes()
        );

        String result = storageService.store(file);

        assertTrue(result.startsWith("/api/public/resume/"));
        assertTrue(result.endsWith(".pdf"));

        String filename = result.substring(
                result.lastIndexOf("/") + 1
        );

        Path storedFile = storageService.load(filename);

        assertTrue(Files.exists(storedFile));
        assertArrayEquals(file.getBytes(), Files.readAllBytes(storedFile));
    }

    @Test
    void storeShouldRejectEmptyFile() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                new byte[0]
        );

        assertThrows(
                ResponseStatusException.class,
                () -> storageService.store(file)
        );
    }

    @Test
    void storeShouldRejectInvalidPdf() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "This is not a PDF".getBytes()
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
                "resume.pdf",
                "application/pdf",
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
                () -> storageService.load("../resume.pdf")
        );
    }

    @Test
    void loadShouldRejectMissingFile() {
        assertThrows(
                ResponseStatusException.class,
                () -> storageService.load(
                        "123e4567-e89b-12d3-a456-426614174000.pdf"
                )
        );
    }

    @Test
    void deleteShouldRemoveExistingManagedFile() throws IOException {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "%PDF-1.7 test content".getBytes()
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
                "/api/public/resume/123e4567-e89b-12d3-a456-426614174000.pdf";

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