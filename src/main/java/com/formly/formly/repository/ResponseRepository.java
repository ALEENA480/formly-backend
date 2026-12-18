package com.formly.formly.repository;

import com.formly.formly.entity.Response;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResponseRepository extends JpaRepository<Response, Long> {

    // all answers of one form (Response -> Submission -> Form)
    List<Response> findBySubmissionFormId(Long formId);

    List<Response> findByQuestionId(Long questionId);

    void deleteBySubmissionFormId(Long formId);
}
