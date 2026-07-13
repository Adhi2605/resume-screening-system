package com.atsapp.resumescreening.controller;

import com.atsapp.resumescreening.config.AppProperties;
import com.atsapp.resumescreening.dto.response.AiStatusResponse;
import com.atsapp.resumescreening.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
@Tag(name = "Settings", description = "System configuration status")
public class SettingsController {

    private final AppProperties appProperties;

    @GetMapping("/ai-status")
    @Operation(summary = "Check whether the AI provider is configured (never returns the API key itself)")
    public ResponseEntity<ApiResponse<AiStatusResponse>> getAiStatus() {
        AppProperties.Ai ai = appProperties.getAi();
        boolean configured;
        String model;

        if ("openai".equalsIgnoreCase(ai.getProvider())) {
            configured = ai.getOpenai().getApiKey() != null && !ai.getOpenai().getApiKey().isBlank();
            model = ai.getOpenai().getModel();
        } else {
            configured = ai.getGemini().getApiKey() != null && !ai.getGemini().getApiKey().isBlank();
            model = ai.getGemini().getModel();
        }

        AiStatusResponse status = AiStatusResponse.builder()
                .provider(ai.getProvider())
                .model(model)
                .configured(configured)
                .build();
        return ResponseEntity.ok(ApiResponse.success(status));
    }
}
