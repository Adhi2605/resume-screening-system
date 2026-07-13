package com.atsapp.resumescreening.service;

import com.atsapp.resumescreening.dto.request.ChangePasswordRequest;
import com.atsapp.resumescreening.dto.request.LoginRequest;
import com.atsapp.resumescreening.dto.request.RegisterRequest;
import com.atsapp.resumescreening.dto.request.UpdateProfileRequest;
import com.atsapp.resumescreening.dto.response.LoginResponse;
import com.atsapp.resumescreening.dto.response.ProfileResponse;
import com.atsapp.resumescreening.entity.AdminUser;
import com.atsapp.resumescreening.exception.BadRequestException;
import com.atsapp.resumescreening.exception.ResourceNotFoundException;
import com.atsapp.resumescreening.repository.AdminUserRepository;
import com.atsapp.resumescreening.security.JwtService;
import com.atsapp.resumescreening.config.AppProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    /** Self-registered accounts always get this role — ADMIN can never be assigned via registration. */
    private static final String SELF_REGISTERED_ROLE = "USER";

    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final AdminUserRepository adminUserRepository;
    private final AppProperties appProperties;
    private final PasswordEncoder passwordEncoder;

    public LoginResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword()));

        UserDetails userDetails = userDetailsService.loadUserByUsername(normalizedEmail);
        String token = jwtService.generateToken(userDetails);

        AdminUser admin = adminUserRepository.findByEmailAndIsActiveTrue(normalizedEmail)
                .orElseThrow(() -> new IllegalStateException("Admin vanished after authentication"));

        return LoginResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .email(admin.getEmail())
                .fullName(admin.getFullName())
                .role(admin.getRole())
                .expiresInMs(appProperties.getJwt().getExpirationMs())
                .build();
    }

    @Transactional
    public ProfileResponse register(RegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Password and confirm password do not match");
        }
        if (!isStrongEnough(request.getPassword())) {
            throw new BadRequestException("Password must contain at least one letter and one number");
        }

        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (adminUserRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists");
        }

        AdminUser user = AdminUser.builder()
                .fullName(request.getFullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(SELF_REGISTERED_ROLE)
                .isActive(true)
                .build();

        adminUserRepository.save(user);
        return toProfileResponse(user);
    }

    private boolean isStrongEnough(String password) {
        boolean hasLetter = password.chars().anyMatch(Character::isLetter);
        boolean hasDigit = password.chars().anyMatch(Character::isDigit);
        return hasLetter && hasDigit;
    }

    public ProfileResponse getProfile(String email) {
        AdminUser admin = findByEmail(email);
        return toProfileResponse(admin);
    }

    @Transactional
    public ProfileResponse updateProfile(String email, UpdateProfileRequest request) {
        AdminUser admin = findByEmail(email);
        admin.setFullName(request.getFullName());
        adminUserRepository.save(admin);
        return toProfileResponse(admin);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        AdminUser admin = findByEmail(email);
        if (!passwordEncoder.matches(request.getCurrentPassword(), admin.getPasswordHash())) {
            throw new BadCredentialsException("Current password is incorrect");
        }
        if (passwordEncoder.matches(request.getNewPassword(), admin.getPasswordHash())) {
            throw new BadRequestException("New password must be different from the current password");
        }
        admin.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        adminUserRepository.save(admin);
    }

    private AdminUser findByEmail(String email) {
        return adminUserRepository.findByEmailAndIsActiveTrue(email)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));
    }

    private ProfileResponse toProfileResponse(AdminUser admin) {
        return ProfileResponse.builder()
                .fullName(admin.getFullName())
                .email(admin.getEmail())
                .role(admin.getRole())
                .memberSince(admin.getCreatedAt())
                .build();
    }
}
