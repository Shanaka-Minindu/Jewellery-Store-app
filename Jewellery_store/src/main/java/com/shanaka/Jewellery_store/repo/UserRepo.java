package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepo extends JpaRepository<User,Long> {
    User findByEmail(String email);
    Optional<User> findByPhone(String phone);
}
