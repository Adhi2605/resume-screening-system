package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.dto.response.ResumeResponse;
import com.atsapp.resumescreening.entity.Resume;
import com.atsapp.resumescreening.exception.ResourceNotFoundException;
import com.atsapp.resumescreening.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

/** Orchestrates resume upload: storage -> PDF text extraction -> AI field extraction -> persistence. */
@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final FileStorageService fileStorageService;
    private final PdfParsingService pdfParsingService;
    private final ResumeExtractionService resumeExtractionService;

    @Transactional
    public List<ResumeResponse> uploadResumes(List<MultipartFile> files, Long uploadedBy) {
        List<ResumeResponse> results = new ArrayList<>();
        for (MultipartFile file : files) {
            results.add(processSingleResume(file, uploadedBy));
        }
        return results;
    }

    private ResumeResponse processSingleResume(MultipartFile file, Long uploadedBy) {
        String storedPath = fileStorageService.store(file);

        Resume resume = Resume.builder()
                .originalFileName(file.getOriginalFilename())
                .storedFilePath(storedPath)
                .fileSizeBytes(file.getSize())
                .uploadedBy(uploadedBy)
                .parsingStatus("PENDING")
                .build();

        try {
            String rawText = pdfParsingService.extractText(file);
            resumeExtractionService.populateExtractedFields(resume, rawText);
        } catch (Exception e) {
            log.error("Failed to parse resume '{}'", file.getOriginalFilename(), e);
            resume.setParsingStatus("FAILED");
        }

        Resume saved = resumeRepository.save(resume);
        return toResponse(saved);
    }

    public Page<ResumeResponse> search(String skill, String name, Pageable pageable) {
        return resumeRepository.search(blankToNull(skill), blankToNull(name), pageable)
                .map(this::toResponse);
    }

    public ResumeResponse getById(Long id) {
        return toResponse(findEntity(id));
    }

    public Resume findEntity(Long id) {
        return resumeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found with id: " + id));
    }

    @Transactional
    public void delete(Long id) {
        if (!resumeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Resume not found with id: " + id);
        }
        resumeRepository.deleteById(id);
    }

    /** Loads the originally uploaded PDF from disk so it can be streamed/viewed in the browser. */
    public org.springframework.core.io.Resource loadFileAsResource(Long id) {
        Resume resume = findEntity(id);
        java.nio.file.Path path = java.nio.file.Paths.get(resume.getStoredFilePath());
        org.springframework.core.io.Resource resource = new org.springframework.core.io.FileSystemResource(path);
        if (!resource.exists() || !resource.isReadable()) {
            throw new ResourceNotFoundException("Stored resume file could not be found for id: " + id);
        }
        return resource;
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }

    private ResumeResponse toResponse(Resume r) {
        return ResumeResponse.builder()
                .id(r.getId())
                .originalFileName(r.getOriginalFileName())
                .candidateName(r.getCandidateName())
                .email(r.getEmail())
                .phone(r.getPhone())
                .skills(r.getSkills())
                .education(r.getEducation())
                .experience(r.getExperience())
                .parsingStatus(r.getParsingStatus())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
