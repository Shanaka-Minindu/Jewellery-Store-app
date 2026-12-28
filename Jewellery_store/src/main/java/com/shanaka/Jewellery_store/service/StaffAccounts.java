package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.AuthProvider;
import com.shanaka.Jewellery_store.model.Role;
import com.shanaka.Jewellery_store.model.User;
import com.shanaka.Jewellery_store.repo.UserRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Gives the emails listed in the settings their staff role each time the app starts. They sign in with Google.
 * Taking an email off the list does not remove its role.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class StaffAccounts implements ApplicationRunner {

    private final UserRepo userRepo;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    @Value("${app.staff.super-admins:}")
    private List<String> superAdmins;

    @Value("${app.staff.admins:}")
    private List<String> admins;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        admins.forEach(email -> grant(email, Role.ADMIN));
        superAdmins.forEach(email -> grant(email, Role.SUPER_ADMIN));
    }

    private void grant(String address, Role role) {
        String email = address.trim().toLowerCase();
        if (email.isEmpty()) return;

        User user = userRepo.findByEmail(email);
        if (user == null) {
            user = User.builder().email(email).firstName(role == Role.SUPER_ADMIN ? "Owner" : "Admin")
                    .authProvider(AuthProvider.GOOGLE).build();
        } else if (user.getRole() == role) {
            return;
        }
        user.setRole(role);
        // Anyone can register with an email they don't own, so a password set before this must stop working.
        user.setPassword(encoder.encode(UUID.randomUUID().toString()));
        user.setPasswordChangedAt(Instant.now());
        userRepo.save(user);
        log.info("Gave a staff account the role {}", role);
    }
}
