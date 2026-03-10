package com.example.crudlogin.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.Refill;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final String LOGIN_PATH      = "/api/auth/login";
    private static final int    MAX_REQUESTS    = 5;
    private static final int    REFILL_MINUTES  = 1;

    // One bucket per client IP — created lazily on first request
    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();

    // ─────────────────────────────────────────────
    // Only intercept POST /api/auth/login
    // ─────────────────────────────────────────────

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !("POST".equalsIgnoreCase(request.getMethod())
                 && LOGIN_PATH.equals(request.getServletPath()));
    }

    // ─────────────────────────────────────────────
    // Main filter logic
    // ─────────────────────────────────────────────

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String ip     = resolveClientIp(request);
        Bucket bucket = buckets.computeIfAbsent(ip, this::newBucket);

        if (bucket.tryConsume(1)) {
            filterChain.doFilter(request, response);
        } else {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setHeader("Retry-After", String.valueOf(REFILL_MINUTES * 60));
            response.setContentType("application/json");
            response.getWriter().write(
                String.format(
                    "{\"success\":false,\"status\":429,\"message\":\"Too many login attempts. Try again in %d minute(s).\"}",
                    REFILL_MINUTES
                )
            );
        }
    }

    // ─────────────────────────────────────────────
    // Bucket factory — 5 tokens, refilled every 1 min
    // ─────────────────────────────────────────────

    private Bucket newBucket(String ip) {
        Bandwidth limit = Bandwidth.classic(
            MAX_REQUESTS,
            Refill.intervally(MAX_REQUESTS, Duration.ofMinutes(REFILL_MINUTES))
        );
        return Bucket.builder().addLimit(limit).build();
    }

    // ─────────────────────────────────────────────
    // Honour X-Forwarded-For when behind a proxy
    // ─────────────────────────────────────────────

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
