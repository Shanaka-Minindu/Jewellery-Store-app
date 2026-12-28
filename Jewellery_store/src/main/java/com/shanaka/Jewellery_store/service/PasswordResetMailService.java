package com.shanaka.Jewellery_store.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;

@Service
@RequiredArgsConstructor
@Slf4j
public class PasswordResetMailService {

    private final JavaMailSender mailSender;
    private final Environment environment;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${app.mail.from:}")
    private String from;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    // Async so the response time does not reveal whether the email address has an account
    @Async
    public void sendResetLink(PasswordResetService.ResetRequest request) {
        String link = frontendUrl + "/account/reset-password?token=" + request.token();

        if (mailHost.isBlank() || from.isBlank()) {
            if (environment.acceptsProfiles(Profiles.of("local"))) {
                log.warn("Email is not configured. Password reset link (local profile only): {}", link);
            } else {
                log.error("Email is not configured (spring.mail.host / app.mail.from), password reset email not sent");
            }
            return;
        }

        try {
            long minutes = PasswordResetService.TOKEN_LIFETIME.toMinutes();
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from, "Ruby & Rue");
            helper.setTo(request.email());
            helper.setSubject("Reset your Ruby & Rue password");
            helper.setText(textBody(request.firstName(), link, minutes),
                    htmlBody(HtmlUtils.htmlEscape(request.firstName()), link, minutes));
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Could not send password reset email", e);
        }
    }

    private static String textBody(String name, String link, long minutes) {
        return """
                Hi %s,

                Use this link to choose a new password for your Ruby & Rue account:
                %s

                The link works once and expires in %d minutes.
                If you didn't ask for this, you can ignore this email.
                """.formatted(name, link, minutes);
    }

    private static String htmlBody(String name, String link, long minutes) {
        return """
                <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px 16px;color:#2b2b2b">
                  <h1 style="font-size:20px;font-weight:400">Reset your password</h1>
                  <p>Hi %s,</p>
                  <p>Choose a new password for your Ruby &amp; Rue account:</p>
                  <p style="margin:28px 0">
                    <a href="%s" style="background:#2b2b2b;color:#ffffff;padding:14px 32px;border-radius:999px;text-decoration:none">Reset password</a>
                  </p>
                  <p>The link works once and expires in %d minutes.</p>
                  <p style="color:#777777">If you didn't ask for this, you can ignore this email.</p>
                </div>
                """.formatted(name, link, minutes);
    }
}
