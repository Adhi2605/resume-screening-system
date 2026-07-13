package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.config.AppProperties;
import com.atsapp.resumescreening.exception.AiServiceException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.util.retry.Retry;

import java.time.Duration;
import java.util.Map;

/**
 * Thin wrapper around the Google Gemini "generateContent" REST endpoint.
 * Handles prompt construction, retries, and safe extraction of the text
 * response. All prompts instruct Gemini to reply with STRICT JSON so
 * downstream services can parse it deterministically.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiAiService {

    private final AppProperties appProperties;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final WebClient webClient = WebClient.builder().build();

    /** Calls Gemini with the given prompt and returns the raw text of the first candidate. */
    public String generateContent(String prompt) {
        AppProperties.Ai.Gemini gemini = appProperties.getAi().getGemini();

        if (gemini.getApiKey() == null || gemini.getApiKey().isBlank()) {
            throw new AiServiceException("GEMINI_API_KEY is not configured. Set it as an environment variable.");
        }

        String url = String.format("%s/%s:generateContent?key=%s",
                gemini.getEndpoint(), gemini.getModel(), gemini.getApiKey());

        Map<String, Object> body = Map.of(
                "contents", new Object[]{
                        Map.of("parts", new Object[]{Map.of("text", prompt)})
                },
                "generationConfig", Map.of(
                        "temperature", 0.2,
                        "responseMimeType", "application/json"
                )
        );

        try {
            String response = webClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(String.class)
                    .retryWhen(Retry.backoff(2, Duration.ofSeconds(1)))
                    .block(Duration.ofSeconds(30));

            return extractTextFromResponse(response);
        } catch (Exception e) {
            log.error("Gemini API call failed", e);
            throw new AiServiceException("AI service call failed: " + e.getMessage(), e);
        }
    }

    private String extractTextFromResponse(String rawJson) {
        try {
            JsonNode root = objectMapper.readTree(rawJson);
            return root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();
        } catch (Exception e) {
            throw new AiServiceException("Could not parse Gemini response payload", e);
        }
    }
}
