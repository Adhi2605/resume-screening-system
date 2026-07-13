package com.atsapp.resumescreening.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class DashboardStatsResponse {
    private long totalResumes;
    private long shortlistedCount;
    private long rejectedCount;
    private long underReviewCount;
    private double averageScore;
    private long totalJobDescriptions;
}
