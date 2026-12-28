package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.PasswordResetToken;
import com.shanaka.Jewellery_store.model.User;
import com.shanaka.Jewellery_store.repo.PasswordResetTokenRepo;
import com.shanaka.Jewellery_store.repo.UserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    public static final Duration TOKEN_LIFETIME = Duration.ofMinutes(30);
    private static final Duration RESEND_COOLDOWN = Duration.ofSeconds(60);

    private final UserRepo userRepo;
    private final PasswordResetTokenRepo tokenRepo;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);
    private final SecureRandom secureRandom = new SecureRandom();

    public record ResetRequest(String email, String firstName, String token) {
    }

    /** Returns empty when no email should be sent: unknown address, or one was sent moments ago. */
    @Transactional
    public Optional<ResetRequest> createResetRequest(String email) {
        User user = userRepo.findByEmail(email.trim().toLowerCase());
        if (user == null) {
            return Optional.empty();
        }

        Instant now = Instant.now();
        if (tokenRepo.existsByUserIdAndCreatedAtAfter(user.getId(), now.minus(RESEND_COOLDOWN))) {
            return Optional.empty();
        }

        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

        // Only the newest link works
        tokenRepo.deleteAllForUser(user.getId());
        tokenRepo.save(PasswordResetToken.builder()
                .tokenHash(hash(token))
                .user(user)
                .createdAt(now)
                .expiresAt(now.plus(TOKEN_LIFETIME))
                .build());

        return Optional.of(new ResetRequest(user.getEmail(), user.getFirstName(), token));
    }

    /** Returns false when the link is unknown, expired or already used. */
    @Transactional
    public boolean resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepo.findByTokenHash(hash(token)).orElse(null);
        if (resetToken == null || resetToken.getExpiresAt().isBefore(Instant.now())) {
            return false;
        }

        User user = resetToken.getUser();
        // The delete count makes the link single-use even if two requests arrive together
        if (tokenRepo.deleteAllForUser(user.getId()) == 0) {
            return false;
        }

        user.setPassword(encoder.encode(newPassword));
        user.setPasswordChangedAt(Instant.now());
        userRepo.save(user);
        return true;
    }

    private static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
