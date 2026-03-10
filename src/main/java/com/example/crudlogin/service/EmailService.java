package com.example.crudlogin.service;

import com.example.crudlogin.model.EmailVerificationToken;
import com.example.crudlogin.model.User;
import com.example.crudlogin.repository.EmailVerificationTokenRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;
import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private EmailVerificationTokenRepository tokenRepository;

    @Value("${app.baseUrl}")
    private String baseUrl;

    @Value("${app.emailVerificationExpirationMs}")
    private Long expirationMs;

    @Value("${spring.mail.username}")
    private String fromEmail;

    /**
     * Creates a new verification token for the user (replaces any existing one)
     * and sends the verification email.
     */
    @Transactional
    public void sendVerificationEmail(User user) {
        // Skip silently in dev when Gmail credentials are not configured
        if (fromEmail == null || fromEmail.isBlank()) {
            log.warn("GMAIL_USERNAME not set — skipping verification email for user: {}", user.getUsername());
            return;
        }

        // Delete any existing token for this user
        tokenRepository.deleteByUser(user);

        // Create new token
        String token = UUID.randomUUID().toString();
        EmailVerificationToken verificationToken = new EmailVerificationToken();
        verificationToken.setToken(token);
        verificationToken.setUser(user);
        verificationToken.setExpiresAt(Instant.now().plusMillis(expirationMs));
        tokenRepository.save(verificationToken);

        // Build and send email
        String verifyUrl = baseUrl + "/api/auth/verify?token=" + token;
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(user.getEmail());
            helper.setSubject("Verify your CrudLogin account");
            helper.setText(buildEmailHtml(user.getUsername(), verifyUrl), true);
            mailSender.send(message);
            log.info("Verification email sent to: {}", user.getEmail());
        } catch (MessagingException e) {
            log.error("Failed to send verification email to {}: {}", user.getEmail(), e.getMessage());
            // Don't throw — registration still succeeds, user can resend
        }
    }

    private String buildEmailHtml(String username, String verifyUrl) {
        return "<!DOCTYPE html>" +
               "<html><body style='font-family:monospace;background:#0a0a0f;color:#e8e8f0;padding:40px'>" +
               "<div style='max-width:480px;margin:0 auto;background:#111118;border:1px solid #2a2a3a;border-radius:6px;padding:36px'>" +
               "<p style='font-size:13px;letter-spacing:0.15em;text-transform:uppercase;color:#4f8ef7;margin-bottom:24px'>⬡ CrudLogin</p>" +
               "<h2 style='font-size:22px;margin-bottom:8px'>Verify your email</h2>" +
               "<p style='color:#6b6b80;margin-bottom:28px'>Hi <strong style='color:#e8e8f0'>" + username + "</strong>, thanks for registering. Click below to verify your email address.</p>" +
               "<a href='" + verifyUrl + "' style='display:inline-block;background:#4f8ef7;color:#fff;text-decoration:none;padding:12px 28px;border-radius:6px;font-size:14px'>Verify email →</a>" +
               "<p style='color:#6b6b80;font-size:12px;margin-top:28px'>This link expires in 24 hours. If you didn't register, ignore this email.</p>" +
               "<p style='color:#2a2a3a;font-size:11px;margin-top:8px;word-break:break-all'>" + verifyUrl + "</p>" +
               "</div></body></html>";
    }
}
