package com.atsapp.resumescreening.controller;

import com.atsapp.resumescreening.dto.response.ApiResponse;
import com.atsapp.resumescreening.dto.response.ResumeResponse;
import com.atsapp.resumescreening.exception.BadRequestException;
import com.atsapp.resumescreening.service.ResumeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
@Tag(name = "Resumes", description = "Upload, search, and manage candidate resumes")
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    @Operation(summary = "Upload one or more resume PDFs for parsing")
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> upload(
            @RequestParam("files") List<MultipartFile> files) {

        if (files == null || files.isEmpty()) {
            throw new BadRequestException("At least one file must be uploaded");
        }
        List<ResumeResponse> results = resumeService.uploadResumes(files, null);
        return ResponseEntity.ok(ApiResponse.success(
                results.size() + " resume(s) processed", results));
    }

    @GetMapping
    @Operation(summary = "Search resumes by skill/name with pagination")
    public ResponseEntity<ApiResponse<Page<ResumeResponse>>> search(
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.success(resumeService.search(skill, name, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single resume's parsed details")
    public ResponseEntity<ApiResponse<ResumeResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(resumeService.getById(id)));
    }

    @GetMapping("/{id}/file")
    @Operation(summary = "Stream the originally uploaded PDF for inline viewing")
    public ResponseEntity<org.springframework.core.io.Resource> viewFile(@PathVariable Long id) {
        org.springframework.core.io.Resource resource = resumeService.loadFileAsResource(id);
        return ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"resume-" + id + ".pdf\"")
                .body(resource);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a resume")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        resumeService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Resume deleted", null));
    }
}
