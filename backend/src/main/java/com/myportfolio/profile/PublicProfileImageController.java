package com.myportfolio.profile;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Path;

@RestController
@RequestMapping("/api/public/profile-images")
public class PublicProfileImageController {

    private final ProfileImageStorageService profileImageStorageService;

    public PublicProfileImageController(
            ProfileImageStorageService profileImageStorageService
    ) {
        this.profileImageStorageService = profileImageStorageService;
    }

    @GetMapping("/{filename}")
    public ResponseEntity<Resource> getProfileImage(
            @PathVariable String filename
    ) {
        Path file = profileImageStorageService.load(filename);
        Resource resource = new FileSystemResource(file);

        MediaType mediaType = switch (
                filename.substring(filename.lastIndexOf('.') + 1)
                        .toLowerCase()
                ) {
            case "jpg" -> MediaType.IMAGE_JPEG;
            case "png" -> MediaType.IMAGE_PNG;
            default -> throw new IllegalStateException(
                    "Unsupported image format."
            );
        };

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "public, max-age=86400"
                )
                .body(resource);
    }
}