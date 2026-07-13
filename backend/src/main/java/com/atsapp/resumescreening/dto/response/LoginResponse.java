package com.atsapp.resumescreening.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String tokenType;
    private String email;
    private String fullName;
    private String role;
    private long expiresInMs;
}
