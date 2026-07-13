package com.atsapp.resumescreening.controller;

import com.atsapp.resumescreening.dto.response.AnalysisResponse;
import com.atsapp.resumescreening.exception.FileProcessingException;
import com.atsapp.resumescreening.service.AnalysisService;
import com.atsapp.resumescreening.service.ReportPdfService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.file.Path;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Tag(name = "Reports", description = "Downloadable PDF analysis reports")
public class ReportController {

    private final AnalysisService analysisService;
    private final ReportPdfService reportPdfService;

    @GetMapping("/analysis/{analysisId}")
    @Operation(summary = "Download a candidate's AI analysis as a PDF report")
    public ResponseEntity<Resource> downloadReport(@PathVariable Long analysisId) {
        AnalysisResponse analysis = analysisService.getById(analysisId);
        Path pdfPath = reportPdfService.generateReport(analysis);

        Resource resource = new FileSystemResource(pdfPath);
        if (!resource.exists()) {
            throw new FileProcessingException("Generated report could not be located on disk");
        }

        String fileName = "analysis-report-" + analysisId + ".pdf";
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                .body(resource);
    }
}
