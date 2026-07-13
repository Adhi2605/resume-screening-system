package com.atsapp.resumescreening.dto.response;

import lombok.Builder;
import lombok.Getter;

/** Reports whether the AI provider is configured — never exposes the actual API key. */
@Getter
@Builder
public class AiStatusResponse {
    private String provider;
    private String model;
    private boolean configured;
}
