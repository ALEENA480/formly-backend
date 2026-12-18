
package com.formly.formly.repository;

import com.formly.formly.entity.Form;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FormRepository extends JpaRepository<Form, Long> {

    Optional<Form> findByShareableToken(String shareableToken);

}
