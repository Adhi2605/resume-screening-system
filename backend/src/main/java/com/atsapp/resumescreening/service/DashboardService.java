package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.dto.response.DashboardStatsResponse;
import com.atsapp.resumescreening.repository.AnalysisResultRepository;
import com.atsapp.resumescreening.repository.JobDescriptionRepository;
import com.atsapp.resumescreening.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/** Aggregates counts and averages for the dashboard overview cards/charts. */
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ResumeRepository resumeRepository;
    private final AnalysisResultRepository analysisResultRepository;
    private final JobDescriptionRepository jobDescriptionRepository;

    public DashboardStatsResponse getStats() {
        long total = resumeRepository.count();
        long shortlisted = analysisResultRepository.countByRecommendation("SHORTLIST");
        long rejected = analysisResultRepository.countByRecommendation("REJECT");
        long underReview = analysisResultRepository.countByRecommendation("REVIEW");
        Double avg = analysisResultRepository.findAverageScore();
        long totalJds = jobDescriptionRepository.count();

        return DashboardStatsResponse.builder()
                .totalResumes(total)
                .shortlistedCount(shortlisted)
                .rejectedCount(rejected)
                .underReviewCount(underReview)
                .averageScore(avg == null ? 0.0 : Math.round(avg * 100.0) / 100.0)
                .totalJobDescriptions(totalJds)
                .build();
    }
}
