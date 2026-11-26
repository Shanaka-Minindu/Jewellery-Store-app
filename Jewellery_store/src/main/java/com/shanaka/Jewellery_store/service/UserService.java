package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.Role;
import com.shanaka.Jewellery_store.model.User;
import com.shanaka.Jewellery_store.repo.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepo userRepo;

    private BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public User registerUser(String firstName, String lastName,String email, String password){
        User findUser = userRepo.findByEmail(email);

        if(findUser != null) {
            throw new RuntimeException("User Already Signed Up.");
        }

        User newUser = new User();
        newUser.setFirstName(firstName);
        newUser.setLastName(lastName);
        newUser.setEmail(email);
        newUser.setRole(Role.USER);
        newUser.setPassword(encoder.encode(password));

        return userRepo.save(newUser);

    }


}
