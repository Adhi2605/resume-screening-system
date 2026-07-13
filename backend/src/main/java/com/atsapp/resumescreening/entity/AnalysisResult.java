package com.atsapp.resumescreening.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "analysis_results", uniqueConstraints = {
        @UniqueConstraint(name = "uq_resume_jd", columnNames = {"resume_id", "job_description_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalysisResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "resume_id", nullable = false)
    private Long resumeId;

    @Column(name = "job_description_id", nullable = false)
    private Long jobDescriptionId;

    @Builder.Default
    @Column(name = "match_score", nullable = false, precision = 5, scale = 2)
    private BigDecimal matchScore = BigDecimal.ZERO;

    @Lob
    @Column(name = "missing_skills", columnDefinition = "TEXT")
    private String missingSkills;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String strengths;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String weaknesses;

    @Builder.Default
    @Column(nullable = false, length = 20)
    private String recommendation = "REVIEW"; // SHORTLIST, REJECT, REVIEW

    @Lob
    @Column(name = "ai_raw_response", columnDefinition = "LONGTEXT")
    private String aiRawResponse;

    @Column(name = "analyzed_at", insertable = true, updatable = false)
    private LocalDateTime analyzedAt;

    @PrePersist
    public void prePersist() {
        if (analyzedAt == null) {
            analyzedAt = LocalDateTime.now();
        }
    }
}
