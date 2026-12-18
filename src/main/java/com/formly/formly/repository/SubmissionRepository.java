package com.formly.formly.repository;

import com.formly.formly.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    List<Submission> findByFormId(Long formId);

    long countByFormId(Long formId);

    void deleteByFormId(Long formId);
}
