package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.entity.Resume;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Turns raw resume text into structured fields. Uses Gemini for the fuzzy
 * fields (name, skills, education, experience) and deterministic regex as
 * a fallback / cross-check for email and phone, since those must be exact.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ResumeExtractionService {

    private final GeminiAiService geminiAiService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}");
    private static final Pattern PHONE_PATTERN =
            Pattern.compile("(\\+?\\d{1,3}[\\s.-]?)?(\\(?\\d{3,5}\\)?[\\s.-]?)\\d{3,4}[\\s.-]?\\d{3,4}");

    public void populateExtractedFields(Resume resume, String rawText) {
        resume.setRawText(rawText);

        // Deterministic fallbacks first, AI response can override with cleaner values.
        resume.setEmail(firstMatch(EMAIL_PATTERN, rawText));
        resume.setPhone(firstMatch(PHONE_PATTERN, rawText));

        try {
            String prompt = buildExtractionPrompt(rawText);
            String aiJson = geminiAiService.generateContent(prompt);
            JsonNode node = objectMapper.readTree(aiJson);

            setIfPresent(node, "name", resume::setCandidateName);
            setIfPresent(node, "email", v -> { if (!v.isBlank()) resume.setEmail(v); });
            setIfPresent(node, "phone", v -> { if (!v.isBlank()) resume.setPhone(v); });
            setIfPresent(node, "skills", resume::setSkills);
            setIfPresent(node, "education", resume::setEducation);
            setIfPresent(node, "experience", resume::setExperience);

            resume.setParsingStatus("SUCCESS");
        } catch (Exception e) {
            log.warn("AI field extraction failed for '{}', keeping regex-only fields", resume.getOriginalFileName(), e);
            resume.setParsingStatus("PARTIAL");
        }
    }

    private String buildExtractionPrompt(String resumeText) {
        return """
            You are a resume parsing engine. Extract the following fields from the
            resume text below and return STRICT JSON with exactly these keys:
            "name", "email", "phone", "skills", "education", "experience".

            - "skills": comma-separated list of technical and soft skills found.
            - "education": short summary of degrees, institutions, and years.
            - "experience": short summary of roles, companies, and durations.
            - If a field cannot be found, return an empty string for it.
            - Do not include any text outside the JSON object.

            RESUME TEXT:
            ---
            %s
            ---
            """.formatted(truncate(resumeText, 12000));
    }

    private void setIfPresent(JsonNode node, String field, java.util.function.Consumer<String> setter) {
        if (node.hasNonNull(field)) {
            setter.accept(node.get(field).asText());
        }
    }

    private String firstMatch(Pattern pattern, String text) {
        Matcher matcher = pattern.matcher(text);
        return matcher.find() ? matcher.group().trim() : null;
    }

    private String truncate(String text, int maxChars) {
        return text.length() <= maxChars ? text : text.substring(0, maxChars);
    }
}
