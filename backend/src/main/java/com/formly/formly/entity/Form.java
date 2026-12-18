
package com.formly.formly.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "forms")
public class Form {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(length = 2000)
    private String description;

    @Column(unique = true, length = 36)
    private String shareableToken;

    private LocalDateTime createdAt;

    public Form() {
    }

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        if (shareableToken == null) {
            shareableToken = UUID.randomUUID().toString();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getShareableToken() {
        return shareableToken;
    }

    public void setShareableToken(String shareableToken) {
        this.shareableToken = shareableToken;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
