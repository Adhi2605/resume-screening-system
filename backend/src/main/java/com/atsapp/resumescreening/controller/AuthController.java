package com.atsapp.resumescreening.controller;

import com.atsapp.resumescreening.dto.request.ChangePasswordRequest;
import com.atsapp.resumescreening.dto.request.LoginRequest;
import com.atsapp.resumescreening.dto.request.RegisterRequest;
import com.atsapp.resumescreening.dto.request.UpdateProfileRequest;
import com.atsapp.resumescreening.dto.response.ApiResponse;
import com.atsapp.resumescreening.dto.response.LoginResponse;
import com.atsapp.resumescreening.dto.response.ProfileResponse;
import com.atsapp.resumescreening.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Registration, login, and profile management")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Register a new account", description = "Creates a USER account (ADMIN cannot be assigned via registration)")
    public ResponseEntity<ApiResponse<ProfileResponse>> register(@Valid @RequestBody RegisterRequest request) {
        ProfileResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Account created successfully", response));
    }

    @PostMapping("/login")
    @Operation(summary = "Login", description = "Authenticates a user and returns a JWT")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @GetMapping("/me")
    @Operation(summary = "Get the current admin's profile")
    public ResponseEntity<ApiResponse<ProfileResponse>> getProfile(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success(authService.getProfile(authentication.getName())));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update the current admin's display name")
    public ResponseEntity<ApiResponse<ProfileResponse>> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request, Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("Profile updated",
                authService.updateProfile(authentication.getName(), request)));
    }

    @PutMapping("/change-password")
    @Operation(summary = "Change the current admin's password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request, Authentication authentication) {
        authService.changePassword(authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully", null));
    }
}
