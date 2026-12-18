package com.formly.formly.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * Calls the AI API from the server, so the API key is never sent to the browser.
 * Any other LLM API can be used: change the URL, headers and JSON below.
 */
@Service
public class AiSummaryService {

    private final RestClient client = RestClient.create();

    @Value("${ai.api-key:}")
    private String apiKey;

    @Value("${ai.model:claude-sonnet-5-5}")
    private String model;

    @Value("${ai.url:https://api.anthropic.com/v1/messages}")
    private String url;

    @SuppressWarnings("unchecked")
    public String summarize(String formData) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("AI key is not set on the server (environment variable ANTHROPIC_API_KEY).");
        }

        String prompt =
                "You are analysing responses to an online form.\n" +
                "Using only the data below, write a short report with:\n" +
                "1. The most common answers for each question.\n" +
                "2. Patterns or trends across the responses.\n" +
                "3. A summary in 3-4 sentences.\n" +
                "Keep it under 200 words and use plain text.\n\n" + formData;

        Map<String, Object> body = Map.of(
                "model", model,
                "max_tokens", 600,
                "messages", List.of(Map.of("role", "user", "content", prompt)));

        Map<String, Object> response = client.post()
                .uri(url)
                .header("x-api-key", apiKey)
                .header("anthropic-version", "2023-06-01")
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(Map.class);

        List<Map<String, Object>> content = (List<Map<String, Object>>) response.get("content");
        return (String) content.get(0).get("text");
    }
}
