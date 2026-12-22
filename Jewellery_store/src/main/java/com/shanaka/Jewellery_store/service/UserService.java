package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.AuthProvider;
import com.shanaka.Jewellery_store.model.Role;
import com.shanaka.Jewellery_store.model.User;
import com.shanaka.Jewellery_store.repo.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepo userRepo;

    private BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public User registerUser(String firstName, String lastName, String email, String password, String phone) {
        String normalizedEmail = email.trim().toLowerCase();
        String normalizedPhone = phone.trim();

        if (userRepo.findByEmail(normalizedEmail) != null) {
            throw new RuntimeException("User Already Signed Up.");
        }

        if (userRepo.findByPhone(normalizedPhone).isPresent()) {
            throw new RuntimeException("Phone number is already registered.");
        }

        User newUser = new User();
        newUser.setFirstName(firstName.trim());
        newUser.setLastName(lastName != null ? lastName.trim() : null);
        newUser.setEmail(normalizedEmail);
        newUser.setRole(Role.USER);
        newUser.setPassword(encoder.encode(password));
        newUser.setPhone(normalizedPhone);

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
                .password(encoder.encode(UUID.randomUUID().toString())) // or null if password column is nullable
                .phone(null)
                .role(Role.USER)
                .authProvider(AuthProvider.GOOGLE)
                .build();

        return userRepo.save(newUser);
    }
}
