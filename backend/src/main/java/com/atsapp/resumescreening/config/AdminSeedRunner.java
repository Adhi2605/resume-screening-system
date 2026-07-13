package com.atsapp.resumescreening.config;

import com.atsapp.resumescreening.entity.AdminUser;
import com.atsapp.resumescreening.repository.AdminUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds a single default admin account on startup, but only if no ADMIN
 * account exists yet (checked by role, not just table emptiness — self-
 * registered USER accounts also live in admin_users). This does not touch
 * the schema, authentication logic, or any existing bean — it purely
 * inserts a row via the existing AdminUserRepository, using the existing
 * PasswordEncoder bean so the stored hash is 100% compatible with the
 * existing login flow.
 *
 * Safe to run on every startup: if an admin already exists (including one
 * created by this runner previously), it does nothing.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AdminSeedRunner implements CommandLineRunner {

    private static final String DEFAULT_FULL_NAME = "Administrator";
    private static final String DEFAULT_EMAIL = "admin@atsapp.com";
    private static final String DEFAULT_PASSWORD = "Admin@123";
    private static final String DEFAULT_ROLE = "ADMIN";

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (adminUserRepository.existsByRole(DEFAULT_ROLE)) {
            log.info("Admin seeding skipped — an ADMIN account already exists.");
            return;
        }

        // Defensive double-check in case an account with this exact email
        // exists under a different role — the unique constraint on email
        // also backs this up at the DB level.
        if (adminUserRepository.existsByEmail(DEFAULT_EMAIL)) {
            log.info("Admin seeding skipped — {} already exists.", DEFAULT_EMAIL);
            return;
        }

        AdminUser admin = AdminUser.builder()
                .fullName(DEFAULT_FULL_NAME)
                .email(DEFAULT_EMAIL)
                .passwordHash(passwordEncoder.encode(DEFAULT_PASSWORD))
                .role(DEFAULT_ROLE)
                .isActive(true)
                .build();

        adminUserRepository.save(admin);
        log.info("Seeded default admin account: {} (change this password after first login).",
                DEFAULT_EMAIL);
    }
}
