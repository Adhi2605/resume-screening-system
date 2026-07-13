package com.atsapp.resumescreening.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class JobDescriptionRequest {

    @NotBlank(message = "Job title is required")
    @Size(max = 200)
    private String title;

    @Size(max = 150)
    private String company;

    @Size(max = 150)
    private String department;

    @Size(max = 150)
    private String location;

    @Size(max = 50)
    private String employmentType;

    @Size(max = 100)
    private String experienceRequired;

    @Size(max = 100)
    private String salaryRange;

    @NotBlank(message = "Job description text is required")
    private String description;

    private String responsibilities;

    private String requiredSkills;

    /** DRAFT or PUBLISHED. Defaults to PUBLISHED in the service layer if omitted. */
    private String status;
}
