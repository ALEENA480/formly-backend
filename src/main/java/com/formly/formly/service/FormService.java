package com.formly.formly.service;

import com.formly.formly.entity.Form;
import com.formly.formly.repository.FormRepository;
import com.formly.formly.repository.QuestionRepository;
import com.formly.formly.repository.ResponseRepository;
import com.formly.formly.repository.SubmissionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FormService {

    private final FormRepository formRepository;
    private final QuestionRepository questionRepository;
    private final SubmissionRepository submissionRepository;
    private final ResponseRepository responseRepository;

    public FormService(FormRepository formRepository,
                       QuestionRepository questionRepository,
                       SubmissionRepository submissionRepository,
                       ResponseRepository responseRepository) {
        this.formRepository = formRepository;
        this.questionRepository = questionRepository;
        this.submissionRepository = submissionRepository;
        this.responseRepository = responseRepository;
    }

    public Form createForm(Form form) {
        return formRepository.save(form);
    }

    public List<Form> getAllForms() {
        return formRepository.findAll();
    }

    public Form getFormById(Long id) {
        return formRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Form not found"));
    }

    public Form getPublicForm(String token) {
        return formRepository.findByShareableToken(token)
                .orElseThrow(() -> new RuntimeException("Public form not found"));
    }

    public Form updateForm(Long id, Form updatedForm) {
        Form form = getFormById(id);

        form.setTitle(updatedForm.getTitle());
        form.setDescription(updatedForm.getDescription());

        return formRepository.save(form);
    }

    // Deletes everything that belongs to the form first (answers, submissions, questions),
    // otherwise MySQL refuses the delete because of the foreign keys.
    @Transactional
    public void deleteForm(Long id) {
        Form form = getFormById(id);
        responseRepository.deleteBySubmissionFormId(id);
        submissionRepository.deleteByFormId(id);
        questionRepository.deleteByFormId(id);
        formRepository.delete(form);
    }
}
