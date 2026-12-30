package com.myportfolio.profile;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Service
public class ProfileImageStorageService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private final Path uploadDirectory;

    public ProfileImageStorageService(
            @Value("${app.upload.directory:./uploads}") String directory
    ) {
        this.uploadDirectory = Path.of(directory)
                .toAbsolutePath()
                .normalize()
                .resolve("profile-images");
    }

    public String store(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an image."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image must not exceed 5 MB."
            );
        }

        try {
            byte[] content = file.getBytes();

            BufferedImage image = ImageIO.read(
                    new ByteArrayInputStream(content)
            );

            if (image == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid image file."
                );
            }

            String extension = switch (
                    file.getContentType() == null ? "" : file.getContentType()
                    ) {
                case "image/jpeg" -> {
                    if (content.length < 3
                            || content[0] != (byte) 0xFF
                            || content[1] != (byte) 0xD8
                            || content[2] != (byte) 0xFF) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Image content does not match its declared format."
                        );
                    }
                    yield "jpg";
                }
                case "image/png" -> {
                    byte[] pngSignature = {
                            (byte) 0x89, 0x50, 0x4E, 0x47,
                            0x0D, 0x0A, 0x1A, 0x0A
                    };

                    if (content.length < pngSignature.length) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Image content does not match its declared format."
                        );
                    }

                    for (int i = 0; i < pngSignature.length; i++) {
                        if (content[i] != pngSignature[i]) {
                            throw new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "Image content does not match its declared format."
                            );
                        }
                    }

                    yield "png";
                }
                default -> throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Only JPEG and PNG images are allowed."
                );
            };

            Files.createDirectories(uploadDirectory);

            String filename = UUID.randomUUID() + "." + extension;

            Path destination = uploadDirectory.resolve(filename).normalize();

            if (!destination.startsWith(uploadDirectory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid file destination."
                );
            }

            Files.write(
                    destination,
                    content,
                    java.nio.file.StandardOpenOption.CREATE_NEW
            );

            return "/api/public/profile-images/" + filename;

        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to store the profile image."
            );
        }
    }

    public Path load(String filename) {

        if (filename == null ||
                !filename.matches("[0-9a-fA-F-]{36}\\.(jpg|png)")) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Profile image not found."
            );
        }

        Path file = uploadDirectory.resolve(filename).normalize();

        if (!file.startsWith(uploadDirectory) ||
                !Files.isRegularFile(file)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Profile image not found."
            );
        }

        return file;
    }

    public void delete(String publicPath) {
        if (publicPath == null ||
                !publicPath.matches(
                        "/api/public/profile-images/[0-9a-fA-F-]{36}\\.(jpg|png)"
                )) {
            return;
        }

        String filename = publicPath.substring(
                publicPath.lastIndexOf("/") + 1
        );

        Path file = uploadDirectory.resolve(filename).normalize();

        if (!file.startsWith(uploadDirectory)) {
            return;
        }

        try {
            Files.deleteIfExists(file);
        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Unable to delete the previous profile image.",
                    exception
            );
        }
    }
}