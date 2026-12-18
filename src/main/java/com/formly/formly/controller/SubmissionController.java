
package com.formly.formly.controller;

import com.formly.formly.entity.Submission;
import com.formly.formly.service.SubmissionService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@CrossOrigin(origins = "*")
public class SubmissionController {

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    // Submit Form
    @PostMapping("/{formId}")
    public Submission submitForm(
            @PathVariable Long formId,
            @RequestBody Map<Long, String> answers) {

        return submissionService.submitForm(formId, answers);
    }

    // View All Submissions By Form ID
    @GetMapping("/{formId}")
    public List<Submission> getSubmissions(@PathVariable Long formId) {
        return submissionService.getSubmissionsByFormId(formId);
    }
}
