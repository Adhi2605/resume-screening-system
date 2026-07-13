package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.dto.request.JobDescriptionRequest;
import com.atsapp.resumescreening.entity.JobDescription;
import com.atsapp.resumescreening.exception.ResourceNotFoundException;
import com.atsapp.resumescreening.repository.JobDescriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class JobDescriptionService {

    private final JobDescriptionRepository jobDescriptionRepository;

    @Transactional
    public JobDescription create(JobDescriptionRequest request, Long createdBy) {
        JobDescription jd = JobDescription.builder()
                .title(request.getTitle())
                .company(request.getCompany())
                .department(request.getDepartment())
                .location(request.getLocation())
                .employmentType(request.getEmploymentType())
                .experienceRequired(request.getExperienceRequired())
                .salaryRange(request.getSalaryRange())
                .description(request.getDescription())
                .responsibilities(request.getResponsibilities())
                .requiredSkills(request.getRequiredSkills())
                .status(normalizeStatus(request.getStatus()))
                .createdBy(createdBy)
                .build();
        return jobDescriptionRepository.save(jd);
    }

    @Transactional
    public JobDescription update(Long id, JobDescriptionRequest request) {
        JobDescription jd = getById(id);
        jd.setTitle(request.getTitle());
        jd.setCompany(request.getCompany());
        jd.setDepartment(request.getDepartment());
        jd.setLocation(request.getLocation());
        jd.setEmploymentType(request.getEmploymentType());
        jd.setExperienceRequired(request.getExperienceRequired());
        jd.setSalaryRange(request.getSalaryRange());
        jd.setDescription(request.getDescription());
        jd.setResponsibilities(request.getResponsibilities());
        jd.setRequiredSkills(request.getRequiredSkills());
        jd.setStatus(normalizeStatus(request.getStatus()));
        return jobDescriptionRepository.save(jd);
    }

    private String normalizeStatus(String status) {
        if (status == null) return "PUBLISHED";
        String upper = status.trim().toUpperCase();
        return upper.equals("DRAFT") ? "DRAFT" : "PUBLISHED";
    }

    public List<JobDescription> getAllActive() {
        return jobDescriptionRepository.findAllByIsActiveTrueOrderByCreatedAtDesc();
    }

    public Page<JobDescription> search(String search, Pageable pageable) {
        return jobDescriptionRepository.search((search == null || search.isBlank()) ? null : search, pageable);
    }

    public JobDescription getById(Long id) {
        return jobDescriptionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job description not found with id: " + id));
    }

    @Transactional
    public void deactivate(Long id) {
        JobDescription jd = getById(id);
        jd.setIsActive(false);
        jobDescriptionRepository.save(jd);
    }
}
