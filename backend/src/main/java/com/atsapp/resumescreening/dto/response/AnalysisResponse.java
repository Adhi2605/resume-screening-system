package com.atsapp.resumescreening.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class AnalysisResponse {
    private Long id;
    private Long resumeId;
    private String candidateName;
    private String candidateEmail;
    private Long jobDescriptionId;
    private String jobTitle;
    private BigDecimal matchScore;
    private String missingSkills;
    private String strengths;
    private String weaknesses;
    private String recommendation;
    private LocalDateTime analyzedAt;
}
