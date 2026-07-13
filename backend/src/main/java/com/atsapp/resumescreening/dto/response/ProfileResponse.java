package com.atsapp.resumescreening.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ProfileResponse {
    private String fullName;
    private String email;
    private String role;
    private LocalDateTime memberSince;
}
