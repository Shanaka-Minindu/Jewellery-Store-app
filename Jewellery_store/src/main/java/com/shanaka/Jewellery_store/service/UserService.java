package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.AuthProvider;
import com.shanaka.Jewellery_store.model.Role;
import com.shanaka.Jewellery_store.model.User;
import com.shanaka.Jewellery_store.repo.UserRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepo userRepo;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    @Transactional
    public User registerUser(
            String firstName,
            String lastName,
            String email,
            String password,
            String phone
    ) {
        String normalizedEmail = email.trim().toLowerCase();
        String normalizedPhone = phone.trim();

        if (userRepo.findByEmail(normalizedEmail) != null) {
            throw new RuntimeException("User Already Signed Up.");
        }

        if (userRepo.findByPhone(normalizedPhone).isPresent()) {
            throw new RuntimeException("Phone number is already registered.");
        }

        User newUser = User.builder()
                .firstName(firstName.trim())
                .lastName(lastName != null && !lastName.isBlank() ? lastName.trim() : null)
                .email(normalizedEmail)
                .role(Role.USER)
                .authProvider(AuthProvider.LOCAL)
                .password(encoder.encode(password))
                .phone(normalizedPhone)
                .build();

        return userRepo.save(newUser);
    }

    @Transactional
    public User loginOrRegisterWithGoogle(String email, String firstName, String lastName) {
        String normalizedEmail = email.trim().toLowerCase();
        User existing = userRepo.findByEmail(normalizedEmail);
        if (existing != null) {
            return existing;
        }

        User newUser = User.builder()
                .email(normalizedEmail)
                .firstName(firstName != null && !firstName.isBlank() ? firstName.trim() : "User")
                .lastName(lastName != null && !lastName.isBlank() ? lastName.trim() : null)
                .password(encoder.encode(UUID.randomUUID().toString()))
                .phone(null)
                .role(Role.USER)
                .authProvider(AuthProvider.GOOGLE)
                .build();

        return userRepo.save(newUser);
    }

    /** False when the account is gone or its password was reset after this refresh token was issued. */
    @Transactional(readOnly = true)
    public boolean isRefreshTokenStillValid(String email, Instant issuedAt) {
        User user = userRepo.findByEmail(email);
        if (user == null) {
            return false;
        }
        // JWT timestamps only have second precision
        return user.getPasswordChangedAt() == null
                || !issuedAt.isBefore(user.getPasswordChangedAt().truncatedTo(ChronoUnit.SECONDS));
    }

    public void logoutUser(Long userId) {
        if (userId != null) {
            log.info("User {} logged out", userId);
        }
        // Hook refresh-token revocation or token-denylist cleanup here if you later persist tokens.
    }
}