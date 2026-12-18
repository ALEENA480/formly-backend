package com.formly.formly.controller;

import com.formly.formly.entity.Form;
import com.formly.formly.entity.Question;
import com.formly.formly.entity.Response;
import com.formly.formly.repository.FormRepository;
import com.formly.formly.repository.QuestionRepository;
import com.formly.formly.repository.ResponseRepository;
import com.formly.formly.repository.SubmissionRepository;
import com.formly.formly.service.AiSummaryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/** Analytics and AI endpoints used by the React analytics page. */
@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    private static final Set<String> CHOICE_TYPES = Set.of("Dropdown", "Radio Buttons", "Checkboxes");

    private final FormRepository formRepository;
    private final QuestionRepository questionRepository;
    private final SubmissionRepository submissionRepository;
    private final ResponseRepository responseRepository;
    private final AiSummaryService aiSummaryService;

    public AnalyticsController(FormRepository formRepository,
                               QuestionRepository questionRepository,
                               SubmissionRepository submissionRepository,
                               ResponseRepository responseRepository,
                               AiSummaryService aiSummaryService) {
        this.formRepository = formRepository;
        this.questionRepository = questionRepository;
        this.submissionRepository = submissionRepository;
        this.responseRepository = responseRepository;
        this.aiSummaryService = aiSummaryService;
    }

    // GET /api/analytics/summary
    @GetMapping("/analytics/summary")
    public Map<String, Object> summary() {
        List<Map<String, Object>> perForm = new ArrayList<>();
        for (Form f : formRepository.findAll()) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("formId", f.getId());
            row.put("name", f.getTitle() == null ? "Untitled form" : f.getTitle());
            row.put("responses", submissionRepository.countByFormId(f.getId()));
            perForm.add(row);
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalForms", formRepository.count());
        result.put("totalSubmissions", submissionRepository.count());
        result.put("perForm", perForm);
        return result;
    }

    // GET /api/forms/{id}/distribution  (for pie charts: how often each option was chosen)
    @GetMapping("/forms/{id}/distribution")
    public List<Map<String, Object>> distribution(@PathVariable Long id) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Question q : questionRepository.findByFormIdOrderByIdAsc(id)) {
            if (!CHOICE_TYPES.contains(q.getQuestionType())) continue;

            Map<String, Integer> counts = new LinkedHashMap<>();
            for (Response r : responseRepository.findByQuestionId(q.getId())) {
                String answer = r.getAnswer();
                if (answer == null || answer.isBlank()) continue;
                // checkbox answers are stored as "A, B, C"
                String[] parts = "Checkboxes".equals(q.getQuestionType()) ? answer.split(",\\s*") : new String[]{answer};
                for (String part : parts) {
                    String value = part.trim();
                    if (!value.isEmpty()) counts.merge(value, 1, Integer::sum);
                }
            }

            List<Map<String, Object>> data = new ArrayList<>();
            counts.forEach((name, value) -> {
                Map<String, Object> d = new LinkedHashMap<>();
                d.put("name", name);
                d.put("value", value);
                data.add(d);
            });

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("questionId", q.getId());
            item.put("label", q.getQuestionText());
            item.put("data", data);
            result.add(item);
        }
        return result;
    }

    // POST /api/forms/{id}/ai-summary
    @PostMapping("/forms/{id}/ai-summary")
    public ResponseEntity<Map<String, String>> aiSummary(@PathVariable Long id) {
        List<Question> questions = questionRepository.findByFormIdOrderByIdAsc(id);
        if (questions.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Form not found or it has no questions"));
        }

        Map<Long, List<String>> answersByQuestion = new HashMap<>();
        for (Response r : responseRepository.findBySubmissionFormId(id)) {
            if (r.getQuestion() == null || r.getAnswer() == null || r.getAnswer().isBlank()) continue;
            answersByQuestion.computeIfAbsent(r.getQuestion().getId(), k -> new ArrayList<>()).add(r.getAnswer());
        }
        if (answersByQuestion.isEmpty()) {
            return ResponseEntity.ok(Map.of("summary", "There are no responses to analyse yet."));
        }

        StringBuilder data = new StringBuilder();
        for (Question q : questions) {
            List<String> values = answersByQuestion.getOrDefault(q.getId(), List.of());
            values = values.subList(0, Math.min(200, values.size())); // keep the request small
            data.append("Question: ").append(q.getQuestionText())
                .append(" (").append(q.getQuestionType()).append(")\n")
                .append("Answers: ").append(String.join(" | ", values)).append("\n\n");
        }

        try {
            return ResponseEntity.ok(Map.of("summary", aiSummaryService.summarize(data.toString())));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("message", "The AI service is not available right now. Try again later."));
        }
    }
}
