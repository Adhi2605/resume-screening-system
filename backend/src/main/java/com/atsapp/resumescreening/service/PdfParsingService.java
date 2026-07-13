package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.exception.FileProcessingException;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

/**
 * Extracts raw text from uploaded PDF resumes using Apache PDFBox.
 */
@Slf4j
@Service
public class PdfParsingService {

    public String extractText(MultipartFile file) {
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            if (document.isEncrypted()) {
                throw new FileProcessingException("Encrypted PDFs are not supported: " + file.getOriginalFilename());
            }
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String text = stripper.getText(document);
            if (text == null || text.isBlank()) {
                throw new FileProcessingException("No extractable text found in: " + file.getOriginalFilename());
            }
            return text;
        } catch (IOException e) {
            log.error("Failed to parse PDF: {}", file.getOriginalFilename(), e);
            throw new FileProcessingException("Could not read PDF file: " + file.getOriginalFilename(), e);
        }
    }
}
