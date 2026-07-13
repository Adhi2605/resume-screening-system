package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.dto.response.AnalysisResponse;
import com.atsapp.resumescreening.entity.AnalysisResult;
import com.atsapp.resumescreening.entity.JobDescription;
import com.atsapp.resumescreening.entity.Resume;
import com.atsapp.resumescreening.exception.ResourceNotFoundException;
import com.atsapp.resumescreening.repository.AnalysisResultRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * Compares a resume against a job description using Gemini and stores the
 * structured verdict (score, missing skills, strengths, weaknesses,
 * shortlist/reject recommendation).
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AnalysisService {

    private final AnalysisResultRepository analysisResultRepository;
    private final ResumeService resumeService;
    private final JobDescriptionService jobDescriptionService;
    private final GeminiAiService geminiAiService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final BigDecimal SHORTLIST_THRESHOLD = BigDecimal.valueOf(70);
    private static final BigDecimal REJECT_THRESHOLD = BigDecimal.valueOf(40);

    @Transactional
    public AnalysisResponse analyzeOne(Long resumeId, Long jobDescriptionId) {
        Resume resume = resumeService.findEntity(resumeId);
        JobDescription jd = jobDescriptionService.getById(jobDescriptionId);
        return toResponse(runAnalysis(resume, jd), resume, jd);
    }

    /** Runs AI comparison for every resume currently in the system against one JD. */
    @Transactional
    public List<AnalysisResponse> analyzeBatch(Long jobDescriptionId, List<Long> resumeIds) {
        JobDescription jd = jobDescriptionService.getById(jobDescriptionId);
        return resumeIds.stream()
                .map(resumeService::findEntity)
                .map(resume -> toResponse(runAnalysis(resume, jd), resume, jd))
                .toList();
    }

    private AnalysisResult runAnalysis(Resume resume, JobDescription jd) {
        String prompt = buildComparisonPrompt(resume, jd);
        String aiRaw;
        JsonNode node;

        try {
            aiRaw = geminiAiService.generateContent(prompt);
            node = objectMapper.readTree(aiRaw);
        } catch (Exception e) {
            log.error("AI comparison failed for resume {} vs JD {}", resume.getId(), jd.getId(), e);
            return persist(resume, jd, BigDecimal.ZERO, "", "", "AI analysis failed: " + e.getMessage(),
                    "REVIEW", null);
        }

        BigDecimal score = clampScore(node.path("matchScore").asDouble(0));
        String missing = node.path("missingSkills").asText("");
        String strengths = node.path("strengths").asText("");
        String weaknesses = node.path("weaknesses").asText("");
        String recommendation = deriveRecommendation(score, node.path("recommendation").asText(""));

        return persist(resume, jd, score, missing, strengths, weaknesses, recommendation, aiRaw);
    }

    private AnalysisResult persist(Resume resume, JobDescription jd, BigDecimal score, String missing,
                                    String strengths, String weaknesses, String recommendation, String aiRaw) {
        AnalysisResult result = analysisResultRepository
                .findByResumeIdAndJobDescriptionId(resume.getId(), jd.getId())
                .orElse(AnalysisResult.builder()
                        .resumeId(resume.getId())
                        .jobDescriptionId(jd.getId())
                        .build());

        result.setMatchScore(score);
        result.setMissingSkills(missing);
        result.setStrengths(strengths);
        result.setWeaknesses(weaknesses);
        result.setRecommendation(recommendation);
        result.setAiRawResponse(aiRaw);
        return analysisResultRepository.save(result);
    }

    /** Falls back to score-based thresholds if the AI didn't return a clean recommendation. */
    private String deriveRecommendation(BigDecimal score, String aiSuggested) {
        String normalized = aiSuggested == null ? "" : aiSuggested.trim().toUpperCase();
        if (normalized.equals("SHORTLIST") || normalized.equals("REJECT") || normalized.equals("REVIEW")) {
            return normalized;
        }
        if (score.compareTo(SHORTLIST_THRESHOLD) >= 0) return "SHORTLIST";
        if (score.compareTo(REJECT_THRESHOLD) < 0) return "REJECT";
        return "REVIEW";
    }

    private BigDecimal clampScore(double raw) {
        double bounded = Math.max(0, Math.min(100, raw));
        return BigDecimal.valueOf(bounded).setScale(2, java.math.RoundingMode.HALF_UP);
    }

    private String buildComparisonPrompt(Resume resume, JobDescription jd) {
        return """
            You are an expert technical recruiter AI. Compare the CANDIDATE RESUME
            against the JOB DESCRIPTION and return STRICT JSON with exactly these keys:
            "matchScore" (number 0-100), "missingSkills" (comma-separated string),
            "strengths" (short paragraph), "weaknesses" (short paragraph),
            "recommendation" (one of: "SHORTLIST", "REVIEW", "REJECT").

            Scoring guide: 70-100 = strong match (SHORTLIST), 40-69 = partial match
            (REVIEW), 0-39 = weak match (REJECT). Do not include text outside the JSON.

            JOB DESCRIPTION:
            Title: %s
            Required Skills: %s
            Description: %s

            CANDIDATE RESUME:
            Skills: %s
            Education: %s
            Experience: %s
            Full Text: %s
            """.formatted(
                jd.getTitle(), nullToEmpty(jd.getRequiredSkills()), truncate(jd.getDescription(), 4000),
                nullToEmpty(resume.getSkills()), nullToEmpty(resume.getEducation()),
                nullToEmpty(resume.getExperience()), truncate(nullToEmpty(resume.getRawText()), 8000));
    }

    public Page<AnalysisResponse> filter(Long jdId, BigDecimal minScore, String recommendation, Pageable pageable) {
        return analysisResultRepository.filter(jdId, minScore, recommendation, pageable)
                .map(result -> {
                    Resume resume = resumeService.findEntity(result.getResumeId());
                    JobDescription jd = jobDescriptionService.getById(result.getJobDescriptionId());
                    return toResponse(result, resume, jd);
                });
    }

    public AnalysisResponse getById(Long id) {
        AnalysisResult result = analysisResultRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Analysis result not found with id: " + id));
        Resume resume = resumeService.findEntity(result.getResumeId());
        JobDescription jd = jobDescriptionService.getById(result.getJobDescriptionId());
        return toResponse(result, resume, jd);
    }

    /**
     * Lets a recruiter manually override the AI's recommendation (e.g. bulk
     * shortlist/reject from the results table) without re-running the model.
     */
    @Transactional
    public AnalysisResponse updateRecommendation(Long id, String recommendation) {
        String normalized = recommendation == null ? "" : recommendation.trim().toUpperCase();
        if (!normalized.equals("SHORTLIST") && !normalized.equals("REJECT") && !normalized.equals("REVIEW")) {
            throw new com.atsapp.resumescreening.exception.BadRequestException(
                    "Recommendation must be one of SHORTLIST, REVIEW, REJECT");
        }
        AnalysisResult result = analysisResultRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Analysis result not found with id: " + id));
        result.setRecommendation(normalized);
        analysisResultRepository.save(result);

        Resume resume = resumeService.findEntity(result.getResumeId());
        JobDescription jd = jobDescriptionService.getById(result.getJobDescriptionId());
        return toResponse(result, resume, jd);
    }

    private AnalysisResponse toResponse(AnalysisResult r, Resume resume, JobDescription jd) {
        return AnalysisResponse.builder()
                .id(r.getId())
                .resumeId(resume.getId())
                .candidateName(resume.getCandidateName())
                .candidateEmail(resume.getEmail())
                .jobDescriptionId(jd.getId())
                .jobTitle(jd.getTitle())
                .matchScore(r.getMatchScore())
                .missingSkills(r.getMissingSkills())
                .strengths(r.getStrengths())
                .weaknesses(r.getWeaknesses())
                .recommendation(r.getRecommendation())
                .analyzedAt(r.getAnalyzedAt())
                .build();
    }

    private String nullToEmpty(String s) { return s == null ? "" : s; }
    private String truncate(String s, int max) { return s.length() <= max ? s : s.substring(0, max); }
}
