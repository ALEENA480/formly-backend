
package com.formly.formly.controller;

import com.formly.formly.entity.Form;
import com.formly.formly.service.FormService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/forms")
@CrossOrigin(origins = "*")
public class FormController {

    private final FormService formService;

    public FormController(FormService formService) {
        this.formService = formService;
    }

    @PostMapping
    public Form createForm(@RequestBody Form form) {
        return formService.createForm(form);
    }

    @GetMapping
    public List<Form> getAllForms() {
        return formService.getAllForms();
    }

    @GetMapping("/{id}")
    public Form getFormById(@PathVariable Long id) {
        return formService.getFormById(id);
    }

    // Get Public Form By Shareable Token
    @GetMapping("/public/{token}")
    public Form getPublicForm(@PathVariable String token) {
    return formService.getPublicForm(token);
}

    @PutMapping("/{id}")
    public Form updateForm(
            @PathVariable Long id,
            @RequestBody Form form) {
        return formService.updateForm(id, form);
    }

    @DeleteMapping("/{id}")
    public String deleteForm(@PathVariable Long id) {
        formService.deleteForm(id);
        return "Form deleted successfully!";
    }
}
