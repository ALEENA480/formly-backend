package com.formly.formly.controller;

import com.formly.formly.entity.Response;
import com.formly.formly.entity.Submission;
import com.formly.formly.repository.ResponseRepository;
import com.formly.formly.repository.SubmissionRepository;
import org.springframework.web.bind.annotation.*;

import java.util.*;

// GET /api/submissions/{formId}/details
// Returns every submission of a form together with its answers:
// [{ "id": 1, "submittedAt": "...", "answers": { "<questionId>": "answer text" } }]
@RestController
@RequestMapping("/api/submissions")
@CrossOrigin(origins = "*")
public class SubmissionDetailsController {

    private final SubmissionRepository submissionRepository;
    private final ResponseRepository responseRepository;

    public SubmissionDetailsController(SubmissionRepository submissionRepository,
                                       ResponseRepository responseRepository) {
        this.submissionRepository = submissionRepository;
        this.responseRepository = responseRepository;
    }

    @GetMapping("/{formId}/details")
    public List<Map<String, Object>> details(@PathVariable Long formId) {
        List<Submission> submissions = submissionRepository.findByFormId(formId);

        Map<Long, Map<String, String>> answersBySubmission = new HashMap<>();
        for (Response r : responseRepository.findBySubmissionFormId(formId)) {
            if (r.getSubmission() == null || r.getQuestion() == null) continue;
            answersBySubmission
                    .computeIfAbsent(r.getSubmission().getId(), k -> new LinkedHashMap<>())
                    .put(String.valueOf(r.getQuestion().getId()), r.getAnswer());
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Submission s : submissions) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", s.getId());
            row.put("submittedAt", s.getSubmittedAt() == null ? null : s.getSubmittedAt().toString());
            row.put("answers", answersBySubmission.getOrDefault(s.getId(), new LinkedHashMap<>()));
            result.add(row);
        }
        return result;
    }
}
