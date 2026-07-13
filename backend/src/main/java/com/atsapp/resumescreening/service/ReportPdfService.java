package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.config.AppProperties;
import com.atsapp.resumescreening.dto.response.AnalysisResponse;
import com.atsapp.resumescreening.exception.FileProcessingException;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/** Renders a single candidate's AI analysis as a downloadable PDF report. */
@Service
@RequiredArgsConstructor
public class ReportPdfService {

    private final AppProperties appProperties;
    private static final DeviceRgb BRAND_COLOR = new DeviceRgb(79, 70, 229); // indigo-600

    public Path generateReport(AnalysisResponse analysis) {
        try {
            Path reportDir = Paths.get(appProperties.getFileStorage().getReportDir());
            Files.createDirectories(reportDir);
            Path outputPath = reportDir.resolve("analysis_" + analysis.getId() + "_" + UUID.randomUUID() + ".pdf");

            try (PdfWriter writer = new PdfWriter(outputPath.toString());
                 PdfDocument pdfDoc = new PdfDocument(writer);
                 Document document = new Document(pdfDoc)) {

                document.add(new Paragraph("AI Resume Screening Report")
                        .setFontSize(20).setBold().setFontColor(BRAND_COLOR));
                document.add(new Paragraph("Generated: " +
                        java.time.LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy, HH:mm")))
                        .setFontSize(9).setFontColor(new DeviceRgb(107, 114, 128)));
                document.add(new Paragraph("\n"));

                Table info = new Table(UnitValue.createPercentArray(new float[]{1, 2})).useAllAvailableWidth();
                addRow(info, "Candidate", nullSafe(analysis.getCandidateName()));
                addRow(info, "Email", nullSafe(analysis.getCandidateEmail()));
                addRow(info, "Job Title", nullSafe(analysis.getJobTitle()));
                addRow(info, "Match Score", analysis.getMatchScore() + " %");
                addRow(info, "Recommendation", analysis.getRecommendation());
                document.add(info);

                document.add(sectionHeader("Missing Skills"));
                document.add(new Paragraph(nullSafe(analysis.getMissingSkills())));

                document.add(sectionHeader("Strengths"));
                document.add(new Paragraph(nullSafe(analysis.getStrengths())));

                document.add(sectionHeader("Weaknesses"));
                document.add(new Paragraph(nullSafe(analysis.getWeaknesses())));
            }
            return outputPath;
        } catch (IOException e) {
            throw new FileProcessingException("Failed to generate PDF report", e);
        }
    }

    private Paragraph sectionHeader(String text) {
        return new Paragraph(text).setBold().setFontSize(13).setFontColor(BRAND_COLOR)
                .setMarginTop(14).setMarginBottom(4);
    }

    private void addRow(Table table, String label, String value) {
        table.addCell(new Cell().add(new Paragraph(label).setBold()).setBorder(null));
        table.addCell(new Cell().add(new Paragraph(value)).setBorder(null).setTextAlignment(TextAlignment.LEFT));
    }

    private String nullSafe(String s) { return (s == null || s.isBlank()) ? "N/A" : s; }
}
