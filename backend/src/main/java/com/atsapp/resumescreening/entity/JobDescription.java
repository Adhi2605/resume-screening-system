package com.atsapp.resumescreening.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "job_descriptions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobDescription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(length = 150)
    private String company;

    @Column(length = 150)
    private String department;

    @Column(length = 150)
    private String location;

    @Column(name = "employment_type", length = 50)
    private String employmentType; // FULL_TIME, PART_TIME, CONTRACT, INTERNSHIP, REMOTE

    @Column(name = "experience_required", length = 100)
    private String experienceRequired;

    @Column(name = "salary_range", length = 100)
    private String salaryRange;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String description;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String responsibilities;

    @Lob
    @Column(name = "required_skills", columnDefinition = "TEXT")
    private String requiredSkills;

    @Builder.Default
    @Column(nullable = false, length = 20)
    private String status = "PUBLISHED"; // DRAFT, PUBLISHED

    @Column(name = "created_by")
    private Long createdBy;

    @Builder.Default
    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
