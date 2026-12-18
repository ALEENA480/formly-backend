package com.formly.formly.repository;

import com.formly.formly.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    List<Question> findByFormIdOrderByIdAsc(Long formId);

    void deleteByFormId(Long formId);
}
