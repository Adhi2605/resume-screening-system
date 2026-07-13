package com.atsapp.resumescreening.repository;

import com.atsapp.resumescreening.entity.Resume;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ResumeRepository extends JpaRepository<Resume, Long> {

    long countByParsingStatus(String status);

    @Query("""
        SELECT r FROM Resume r
        WHERE (:skill IS NULL OR LOWER(r.skills) LIKE LOWER(CONCAT('%', :skill, '%')))
          AND (:name IS NULL OR LOWER(r.candidateName) LIKE LOWER(CONCAT('%', :name, '%')))
        ORDER BY r.createdAt DESC
    """)
    Page<Resume> search(@Param("skill") String skill, @Param("name") String name, Pageable pageable);
}
