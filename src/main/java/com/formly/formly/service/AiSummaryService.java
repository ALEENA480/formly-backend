package com.formly.formly.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * Calls the Gemini API from the server, so the API key is never sent to the browser.
 * The key is read from the environment variable GEMINI_API_KEY (set it in Railway Variables).
 * Optional: GEMINI_MODEL changes the model without touching the code.
 */
@Service
public class AiSummaryService {

    private final RestClient client = RestClient.create();

    @Value("${GEMINI_API_KEY:}")
    private String apiKey;

    @Value("${GEMINI_MODEL:gemini-3.5-flash-lite}")
    private String model;

    @SuppressWarnings("unchecked")
    public String summarize(String formData) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("AI key is not set on the server (environment variable GEMINI_API_KEY).");
        }

        String prompt =
                "You are analysing responses to an online form.\n" +
                "Using only the data below, write a short report with:\n" +
                "1. The most common answers for each question.\n" +
                "2. Patterns or trends across the responses.\n" +
                "3. A summary in 3-4 sentences.\n" +
                "Keep it under 200 words and use plain text.\n\n" + formData;

        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of("maxOutputTokens", 2000));

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";

        Map<String, Object> response = client.post()
                .uri(url)
                .header("x-goog-api-key", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(Map.class);

        List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
        if (candidates == null || candidates.isEmpty()) {
            throw new IllegalStateException("The AI returned no answer. Try again.");
        }
        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        return (String) parts.get(0).get("text");
    }
}