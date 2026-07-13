package com.atsapp.resumescreening.controller;

import com.atsapp.resumescreening.dto.response.AnalysisResponse;
import com.atsapp.resumescreening.dto.response.ApiResponse;
import com.atsapp.resumescreening.service.AnalysisService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/analysis")
@RequiredArgsConstructor
@Tag(name = "Analysis", description = "AI-powered resume-to-job-description matching")
public class AnalysisController {

    private final AnalysisService analysisService;

    @PostMapping("/run")
    @Operation(summary = "Run AI analysis for one resume against one job description")
    public ResponseEntity<ApiResponse<AnalysisResponse>> analyzeOne(
            @RequestParam Long resumeId, @RequestParam Long jobDescriptionId) {
        return ResponseEntity.ok(ApiResponse.success(
                analysisService.analyzeOne(resumeId, jobDescriptionId)));
    }

    @PostMapping("/run-batch")
    @Operation(summary = "Run AI analysis for multiple resumes against one job description")
    public ResponseEntity<ApiResponse<List<AnalysisResponse>>> analyzeBatch(
            @RequestParam Long jobDescriptionId, @RequestBody List<Long> resumeIds) {
        return ResponseEntity.ok(ApiResponse.success(
                analysisService.analyzeBatch(jobDescriptionId, resumeIds)));
    }

    @GetMapping
    @Operation(summary = "Filter analysis results by job description, minimum score, and recommendation")
    public ResponseEntity<ApiResponse<Page<AnalysisResponse>>> filter(
            @RequestParam Long jobDescriptionId,
            @RequestParam(required = false) BigDecimal minScore,
            @RequestParam(required = false) String recommendation,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "matchScore"));
        return ResponseEntity.ok(ApiResponse.success(
                analysisService.filter(jobDescriptionId, minScore, recommendation, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single analysis result by id")
    public ResponseEntity<ApiResponse<AnalysisResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(analysisService.getById(id)));
    }

    @PatchMapping("/{id}/recommendation")
    @Operation(summary = "Manually override the recommendation (bulk shortlist/reject from the UI)")
    public ResponseEntity<ApiResponse<AnalysisResponse>> updateRecommendation(
            @PathVariable Long id, @RequestParam String recommendation) {
        return ResponseEntity.ok(ApiResponse.success(
                analysisService.updateRecommendation(id, recommendation)));
    }
}
