package com.atsapp.resumescreening.repository;

import com.atsapp.resumescreening.entity.AdminUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdminUserRepository extends JpaRepository<AdminUser, Long> {
    Optional<AdminUser> findByEmailAndIsActiveTrue(String email);
    boolean existsByEmail(String email);
    boolean existsByRole(String role);
}
