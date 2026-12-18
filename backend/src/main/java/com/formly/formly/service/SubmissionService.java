
package com.formly.formly.service;

import com.formly.formly.entity.*;
import com.formly.formly.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Map;
import java.util.List;

@Service
public class SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final ResponseRepository responseRepository;
    private final FormRepository formRepository;
    private final QuestionRepository questionRepository;

    public SubmissionService(
            SubmissionRepository submissionRepository,
            ResponseRepository responseRepository,
            FormRepository formRepository,
            QuestionRepository questionRepository) {

        this.submissionRepository = submissionRepository;
        this.responseRepository = responseRepository;
        this.formRepository = formRepository;
        this.questionRepository = questionRepository;
    }

    @Transactional
    public Submission submitForm(Long formId, Map<Long, String> answers) {

        Form form = formRepository.findById(formId)
                .orElseThrow(() -> new RuntimeException("Form not found"));

        Submission submission = new Submission();
        submission.setForm(form);
        submission = submissionRepository.save(submission);

        for (Map.Entry<Long, String> entry : answers.entrySet()) {

            Question question = questionRepository.findById(entry.getKey())
                    .orElseThrow(() -> new RuntimeException("Question not found"));

            if (question.getForm() == null ||
                !question.getForm().getId().equals(formId)) {
                throw new RuntimeException("Question does not belong to this form");
            }

            Response response = new Response();
            response.setSubmission(submission);
            response.setQuestion(question);
            response.setAnswer(entry.getValue());

            responseRepository.save(response);
        }

        return submission;
    }

    // Get All Submissions By Form ID
    public List<Submission> getSubmissionsByFormId(Long formId) {
        return submissionRepository.findByFormId(formId);
    }
}
