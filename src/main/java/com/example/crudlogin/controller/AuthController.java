package com.example.crudlogin.controller;

import com.example.crudlogin.dto.JwtResponse;
import com.example.crudlogin.dto.LoginRequest;
import com.example.crudlogin.dto.UserDto;
import com.example.crudlogin.model.RefreshToken;
import com.example.crudlogin.model.User;
import com.example.crudlogin.security.JwtTokenProvider;
import com.example.crudlogin.service.EmailService;
import com.example.crudlogin.service.RefreshTokenService;
import com.example.crudlogin.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.validation.constraints.NotBlank;

/**
 * REST Controller for authentication operations.
 * Exception handling delegated to GlobalExceptionHandler.
 */
@Slf4j
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private UserService userService;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Autowired
    private EmailService emailService;

    /**
     * Register a new user.
     * Validates required fields via OnCreate group.
     */
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Validated(UserDto.OnCreate.class) @RequestBody UserDto userDTO) {
        UserDto registered = userService.registerUser(userDTO);
        User user = userService.getUserEntityByEmail(registered.getEmail());
        emailService.sendVerificationEmail(user);
        log.info("User registered: {}", user.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse(true, "User registered successfully. Please check your email to verify your account.", registered.getId()));
    }

    /**
     * Login — returns short-lived access token + long-lived refresh token.
     */
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getUsername(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String accessToken = tokenProvider.generateToken(authentication);

        UserDto userDTO = userService.getUserByUsername(loginRequest.getUsername());
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(userDTO.getId());

        log.info("User logged in: {}", loginRequest.getUsername());

        return ResponseEntity.ok(new JwtResponse(
                accessToken,
                refreshToken.getToken(),
                userDTO.getId(),
                userDTO.getUsername(),
                userDTO.getEmail(),
                userDTO.getRoles()
        ));
    }

    /**
     * Refresh — exchange a valid refresh token for a new access token.
     * POST /api/auth/refresh
     * Body: { "refreshToken": "<token>" }
     */
    @PostMapping("/refresh")
    public ResponseEntity<?> refreshToken(@RequestBody RefreshRequest request) {
        RefreshToken refreshToken = refreshTokenService.findByToken(request.getRefreshToken());
        refreshTokenService.verifyExpiration(refreshToken);

        String newAccessToken = tokenProvider.generateTokenFromUsername(
                refreshToken.getUser().getUsername()
        );

        log.info("Access token refreshed for user: {}", refreshToken.getUser().getUsername());

        return ResponseEntity.ok(new TokenRefreshResponse(newAccessToken, request.getRefreshToken()));
    }

    /**
     * Verify email — called when user clicks the link in their email.
     * GET /api/auth/verify?token=<uuid>
     */
    @GetMapping("/verify")
    public ResponseEntity<?> verifyEmail(@RequestParam String token) {
        userService.verifyEmail(token);
        return ResponseEntity.ok(new ApiResponse(true, "Email verified successfully. You can now log in.", null));
    }

    /**
     * Resend verification email.
     * POST /api/auth/resend-verification
     * Body: { "email": "<email>" }
     */
    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerification(@RequestBody ResendVerificationRequest request) {
        User user = userService.getUserEntityByEmail(request.getEmail());
        if (Boolean.TRUE.equals(user.getIsEmailVerified())) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Email is already verified.", null));
        }
        emailService.sendVerificationEmail(user);
        log.info("Verification email resent to: {}", request.getEmail());
        return ResponseEntity.ok(new ApiResponse(true, "Verification email resent. Please check your inbox.", null));
    }

    /**
     * Logout — invalidates the refresh token for the given user id.
     * POST /api/auth/logout
     * Body: { "userId": <id> }
     */
    @PostMapping("/logout")
    public ResponseEntity<?> logoutUser(@RequestBody LogoutRequest request) {
        refreshTokenService.deleteByUserId(request.getUserId());
        log.info("User logged out, userId: {}", request.getUserId());
        return ResponseEntity.ok(new ApiResponse(true, "Logged out successfully", null));
    }

    // ─────────────────────────────────────────────
    // Inner request / response DTOs
    // ─────────────────────────────────────────────

    public static class ApiResponse {
        public boolean success;
        public String message;
        public Object data;

        public ApiResponse(boolean success, String message, Object data) {
            this.success = success;
            this.message = message;
            this.data = data;
        }

        public boolean isSuccess() { return success; }
        public void setSuccess(boolean s) { this.success = s; }
        public String getMessage() { return message; }
        public void setMessage(String m) { this.message = m; }
        public Object getData() { return data; }
        public void setData(Object d) { this.data = d; }
    }

    public static class RefreshRequest {
        @NotBlank
        private String refreshToken;
        public String getRefreshToken() { return refreshToken; }
        public void setRefreshToken(String t) { this.refreshToken = t; }
    }

    public static class LogoutRequest {
        private Long userId;
        public Long getUserId() { return userId; }
        public void setUserId(Long id) { this.userId = id; }
    }

    public static class ResendVerificationRequest {
        private String email;
        public String getEmail() { return email; }
        public void setEmail(String e) { this.email = e; }
    }

    public static class TokenRefreshResponse {
        public String accessToken;
        public String refreshToken;
        public String type = "Bearer";

        public TokenRefreshResponse(String accessToken, String refreshToken) {
            this.accessToken = accessToken;
            this.refreshToken = refreshToken;
        }
    }
}
