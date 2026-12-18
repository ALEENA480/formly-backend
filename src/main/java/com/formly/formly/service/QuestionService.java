
package com.formly.formly.service;

import com.formly.formly.entity.Question;
import com.formly.formly.entity.Form;
import com.formly.formly.repository.QuestionRepository;
import com.formly.formly.repository.FormRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final FormRepository formRepository;

    public QuestionService(QuestionRepository questionRepository,
                           FormRepository formRepository) {
        this.questionRepository = questionRepository;
        this.formRepository = formRepository;
    }

    // Create Question
    public Question createQuestion(Question question) {

        if (question.getForm() == null || question.getForm().getId() == null) {
            throw new RuntimeException("Form ID is required!");
        }

        Long formId = question.getForm().getId();

        Form form = formRepository.findById(formId)
                .orElseThrow(() -> new RuntimeException("Form not found!"));

        question.setForm(form);

        return questionRepository.save(question);
    }

    // Get All Questions
    public List<Question> getAllQuestions() {
        return questionRepository.findAll();
    }

    // Get Question By ID
    public Question getQuestionById(Long id) {
        return questionRepository.findById(id).orElse(null);
    }

    // Update Question
    public Question updateQuestion(Long id, Question updatedQuestion) {

        Question existingQuestion = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found!"));

        existingQuestion.setQuestionText(updatedQuestion.getQuestionText());
        existingQuestion.setQuestionType(updatedQuestion.getQuestionType());
        existingQuestion.setRequired(updatedQuestion.isRequired());
        existingQuestion.setOptions(updatedQuestion.getOptions());

        return questionRepository.save(existingQuestion);
    }

    // Delete Question
    public void deleteQuestion(Long id) {
        questionRepository.deleteById(id);
    }
}
