package com.atsapp.resumescreening.controller;

import com.atsapp.resumescreening.dto.request.JobDescriptionRequest;
import com.atsapp.resumescreening.dto.response.ApiResponse;
import com.atsapp.resumescreening.entity.JobDescription;
import com.atsapp.resumescreening.service.JobDescriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/job-descriptions")
@RequiredArgsConstructor
@Tag(name = "Job Descriptions", description = "Create and manage job postings used for AI matching")
public class JobDescriptionController {

    private final JobDescriptionService jobDescriptionService;

    @PostMapping
    @Operation(summary = "Create a job description")
    public ResponseEntity<ApiResponse<JobDescription>> create(@Valid @RequestBody JobDescriptionRequest request) {
        JobDescription created = jobDescriptionService.create(request, null);
        return ResponseEntity.ok(ApiResponse.success("Job description created", created));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing job description")
    public ResponseEntity<ApiResponse<JobDescription>> update(@PathVariable Long id,
                                                                @Valid @RequestBody JobDescriptionRequest request) {
        JobDescription updated = jobDescriptionService.update(id, request);
        return ResponseEntity.ok(ApiResponse.success("Job description updated", updated));
    }

    @GetMapping
    @Operation(summary = "List all active job descriptions (unpaginated, for dropdowns)")
    public ResponseEntity<ApiResponse<List<JobDescription>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(jobDescriptionService.getAllActive()));
    }

    @GetMapping("/search")
    @Operation(summary = "Search job descriptions with pagination")
    public ResponseEntity<ApiResponse<Page<JobDescription>>> search(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(ApiResponse.success(jobDescriptionService.search(search, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a job description by id")
    public ResponseEntity<ApiResponse<JobDescription>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(jobDescriptionService.getById(id)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Deactivate (soft-delete) a job description")
    public ResponseEntity<ApiResponse<Void>> deactivate(@PathVariable Long id) {
        jobDescriptionService.deactivate(id);
        return ResponseEntity.ok(ApiResponse.success("Job description deactivated", null));
    }
}
