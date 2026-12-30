package com.myportfolio.profile;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class PublicResumeControllerTest {

    @TempDir
    Path tempDirectory;

    private MockMvc mockMvc;
    private ResumeStorageService resumeStorageService;

    @BeforeEach
    void setUp() {
        resumeStorageService = mock(ResumeStorageService.class);

        PublicResumeController controller =
                new PublicResumeController(resumeStorageService);

        mockMvc = MockMvcBuilders
                .standaloneSetup(controller)
                .build();
    }

    @Test
    void downloadResumeShouldReturnPdfInline() throws Exception {
        String filename =
                "123e4567-e89b-12d3-a456-426614174000.pdf";

        Path pdfFile = tempDirectory.resolve(filename);
        Files.write(pdfFile, "%PDF-1.7 test content".getBytes());

        when(resumeStorageService.load(filename))
                .thenReturn(pdfFile);

        mockMvc.perform(get("/api/public/resume/{filename}", filename))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andExpect(header().string(
                        "Content-Disposition",
                        "inline; filename=\"resume.pdf\""
                ))
                .andExpect(content().bytes(
                        Files.readAllBytes(pdfFile)
                ));

        verify(resumeStorageService).load(filename);
    }

    @Test
    void downloadResumeShouldReturnNotFoundForMissingFile() throws Exception {
        String filename =
                "123e4567-e89b-12d3-a456-426614174000.pdf";

        when(resumeStorageService.load(filename))
                .thenThrow(new ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND,
                        "CV file not found."
                ));

        mockMvc.perform(get("/api/public/resume/{filename}", filename))
                .andExpect(status().isNotFound());

        verify(resumeStorageService).load(filename);
    }
}