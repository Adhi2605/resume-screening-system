package com.atsapp.resumescreening.repository;

import com.atsapp.resumescreening.entity.AnalysisResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface AnalysisResultRepository extends JpaRepository<AnalysisResult, Long> {

    List<AnalysisResult> findByJobDescriptionIdOrderByMatchScoreDesc(Long jobDescriptionId);

    Optional<AnalysisResult> findByResumeIdAndJobDescriptionId(Long resumeId, Long jobDescriptionId);

    long countByRecommendation(String recommendation);

    @Query("SELECT AVG(a.matchScore) FROM AnalysisResult a")
    Double findAverageScore();

    @Query("""
        SELECT a FROM AnalysisResult a
        WHERE a.jobDescriptionId = :jdId
          AND (:minScore IS NULL OR a.matchScore >= :minScore)
          AND (:recommendation IS NULL OR a.recommendation = :recommendation)
        ORDER BY a.matchScore DESC
    """)
    Page<AnalysisResult> filter(@Param("jdId") Long jdId,
                                 @Param("minScore") BigDecimal minScore,
                                 @Param("recommendation") String recommendation,
                                 Pageable pageable);
}
