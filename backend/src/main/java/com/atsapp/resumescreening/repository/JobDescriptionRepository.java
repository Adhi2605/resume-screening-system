package com.atsapp.resumescreening.repository;

import com.atsapp.resumescreening.entity.JobDescription;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface JobDescriptionRepository extends JpaRepository<JobDescription, Long> {
    List<JobDescription> findAllByIsActiveTrueOrderByCreatedAtDesc();

    @Query("""
        SELECT jd FROM JobDescription jd
        WHERE jd.isActive = true
          AND (:search IS NULL OR LOWER(jd.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(jd.company) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY jd.createdAt DESC
    """)
    Page<JobDescription> search(@Param("search") String search, Pageable pageable);
}
