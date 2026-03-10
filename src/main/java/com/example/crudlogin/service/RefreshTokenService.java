package com.example.crudlogin.service;

import com.example.crudlogin.exception.BadRequestException;
import com.example.crudlogin.exception.ResourceNotFoundException;
import com.example.crudlogin.model.RefreshToken;
import com.example.crudlogin.model.User;
import com.example.crudlogin.repository.RefreshTokenRepository;
import com.example.crudlogin.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
public class RefreshTokenService {

    @Value("${app.refreshTokenExpirationMs:604800000}")
    private long refreshTokenExpirationMs;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private UserRepository userRepository;

    // ─────────────────────────────────────────────
    // Create — one refresh token per user (replaces existing)
    // ─────────────────────────────────────────────

    @Transactional
    public RefreshToken createRefreshToken(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        // Delete any existing refresh token for this user
        refreshTokenRepository.deleteByUser(user);

        RefreshToken refreshToken = new RefreshToken(
                user,
                UUID.randomUUID().toString(),
                Instant.now().plusMillis(refreshTokenExpirationMs)
        );

        refreshToken = refreshTokenRepository.save(refreshToken);
        log.debug("Refresh token created for user: {}", user.getUsername());
        return refreshToken;
    }

    // ─────────────────────────────────────────────
    // Verify — throws if expired, deletes and forces re-login
    // ─────────────────────────────────────────────

    @Transactional
    public RefreshToken verifyExpiration(RefreshToken token) {
        if (token.getExpiresAt().isBefore(Instant.now())) {
            refreshTokenRepository.delete(token);
            log.warn("Refresh token expired for user: {}", token.getUser().getUsername());
            throw new BadRequestException("Refresh token expired. Please log in again.");
        }
        return token;
    }

    // ─────────────────────────────────────────────
    // Find by token string
    // ─────────────────────────────────────────────

    public RefreshToken findByToken(String token) {
        return refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new BadRequestException("Invalid refresh token."));
    }

    // ─────────────────────────────────────────────
    // Delete — used on logout
    // ─────────────────────────────────────────────

    @Transactional
    public void deleteByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        refreshTokenRepository.deleteByUser(user);
        log.debug("Refresh token deleted for user: {}", user.getUsername());
    }
}
