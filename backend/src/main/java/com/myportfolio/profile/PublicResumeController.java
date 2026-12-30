package com.myportfolio.profile;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestParam;

import java.nio.file.Path;

@RestController
@RequestMapping("/api/public/resume")
public class PublicResumeController {

    private final ResumeStorageService resumeStorageService;

    public PublicResumeController(
            ResumeStorageService resumeStorageService
    ) {
        this.resumeStorageService = resumeStorageService;
    }

    @GetMapping("/{filename}")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable String filename,
            @RequestParam(defaultValue = "false") boolean download
    ) {
        Path file = resumeStorageService.load(filename);
        Resource resource = new FileSystemResource(file);

        ContentDisposition disposition = download
                ? ContentDisposition.attachment()
                .filename("resume.pdf")
                .build()
                : ContentDisposition.inline()
                .filename("resume.pdf")
                .build();

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .body(resource);
    }
}