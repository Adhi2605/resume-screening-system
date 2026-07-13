package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.config.AppProperties;
import com.atsapp.resumescreening.exception.FileProcessingException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/** Persists uploaded resume PDFs to disk under a UUID-prefixed, collision-safe name. */
@Service
@RequiredArgsConstructor
public class FileStorageService {

    private final AppProperties appProperties;

    public String store(MultipartFile file) {
        validate(file);
        try {
            Path uploadDir = Paths.get(appProperties.getFileStorage().getUploadDir());
            Files.createDirectories(uploadDir);

            String safeName = UUID.randomUUID() + "_" + sanitize(file.getOriginalFilename());
            Path target = uploadDir.resolve(safeName);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return target.toString();
        } catch (IOException e) {
            throw new FileProcessingException("Failed to store file: " + file.getOriginalFilename(), e);
        }
    }

    private void validate(MultipartFile file) {
        if (file.isEmpty()) {
            throw new FileProcessingException("Uploaded file is empty: " + file.getOriginalFilename());
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new FileProcessingException("Only PDF files are supported: " + file.getOriginalFilename());
        }
    }

    private String sanitize(String fileName) {
        if (fileName == null) return "resume.pdf";
        return fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
    }
}
