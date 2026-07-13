package com.atsapp.resumescreening.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ResumeResponse {
    private Long id;
    private String originalFileName;
    private String candidateName;
    private String email;
    private String phone;
    private String skills;
    private String education;
    private String experience;
    private String parsingStatus;
    private LocalDateTime createdAt;
}
