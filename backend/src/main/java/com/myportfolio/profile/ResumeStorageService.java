package com.myportfolio.profile;


import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;



import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import java.util.UUID;



@Service
public class ResumeStorageService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private final Path uploadDirectory;


    public ResumeStorageService(
            @Value("${app.upload.directory:./uploads}") String directory
    ) {
        this.uploadDirectory = Path.of(directory)
                .toAbsolutePath()
                .normalize();
    }

    public String store(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a PDF file."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The PDF file must not exceed 5 MB."
            );
        }

        try {
            byte[] content = file.getBytes();

            if (!isPdf(content)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Only valid PDF files are allowed."
                );
            }

            Files.createDirectories(uploadDirectory);

            String filename = UUID.randomUUID() + ".pdf";
            Path destination = uploadDirectory.resolve(filename)
                    .normalize();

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

            return "/api/public/resume/" + filename;

        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to store the uploaded PDF."
            );
        }
    }

    public Path load(String filename) {

        if (filename == null ||
                !filename.matches(
                        "[0-9a-fA-F-]{36}\\.pdf"
                )) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "CV file not found."
            );
        }

        Path file = uploadDirectory.resolve(filename).normalize();

        if (!file.startsWith(uploadDirectory) ||
                !Files.isRegularFile(file)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "CV file not found."
            );
        }

        return file;
    }

    private boolean isPdf(byte[] content) {
        return content.length >= 5
                && content[0] == '%'
                && content[1] == 'P'
                && content[2] == 'D'
                && content[3] == 'F'
                && content[4] == '-';
    }

    public void delete(String publicPath) {
        if (publicPath == null ||
                !publicPath.matches(
                        "/api/public/resume/[0-9a-fA-F-]{36}\\.pdf"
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
                    "Unable to delete the previous résumé file.",
                    exception
            );
        }
    }
}