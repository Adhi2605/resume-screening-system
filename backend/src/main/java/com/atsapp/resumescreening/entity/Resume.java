package com.atsapp.resumescreening.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "resumes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "original_file_name", nullable = false)
    private String originalFileName;

    @Column(name = "stored_file_path", nullable = false, length = 500)
    private String storedFilePath;

    @Column(name = "file_size_bytes")
    private Long fileSizeBytes;

    @Column(name = "candidate_name", length = 150)
    private String candidateName;

    @Column(length = 150)
    private String email;

    @Column(length = 50)
    private String phone;

    // Intentionally NOT @Lob: this field is searched via LOWER()/LIKE in
    // ResumeRepository.search(). Under Hibernate 6, @Lob maps a String to
    // CLOB, and CLOB rejects string functions like LOWER() (throws
    // FunctionArgumentException). columnDefinition still keeps the actual
    // MySQL column as TEXT — only Hibernate's Java-side type mapping changes.
    @Column(columnDefinition = "TEXT")
    private String skills;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String education;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String experience;

    @Lob
    @Column(name = "raw_text", columnDefinition = "LONGTEXT")
    private String rawText;

    @Builder.Default
    @Column(name = "parsing_status", nullable = false, length = 30)
    private String parsingStatus = "PENDING";

    @Column(name = "uploaded_by")
    private Long uploadedBy;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
