package com.shanaka.Jewellery_store;

import com.shanaka.Jewellery_store.model.Role;
import com.shanaka.Jewellery_store.model.User;
import com.shanaka.Jewellery_store.repo.UserRepo;
import com.shanaka.Jewellery_store.service.StaffAccounts;
import com.shanaka.Jewellery_store.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@ActiveProfiles("test")
@TestPropertySource(locations = "classpath:in-memory-test.properties", properties = {
        "app.staff.super-admins=Owner@example.com, owner2@example.com",
        "app.staff.admins=admin@example.com"
})
@SpringBootTest
@Transactional
class StaffAccountsTests {

    @Autowired
    private StaffAccounts staffAccounts;
    @Autowired
    private UserRepo userRepo;
    @Autowired
    private UserService userService;

    @Test
    void createsStaffWhoThenSignInWithGoogle() {
        assertEquals(Role.SUPER_ADMIN, userRepo.findByEmail("owner2@example.com").getRole());
        assertEquals(Role.ADMIN, userService.loginOrRegisterWithGoogle("admin@example.com", "A", "B").getRole());
        assertEquals(Role.SUPER_ADMIN, userService.loginOrRegisterWithGoogle("owner@example.com", "A", "B").getRole());
    }

    @Test
    void someoneWhoRegisteredTheEmailFirstDoesNotBecomeAdmin() {
        Instant before = Instant.now().minusSeconds(5);
        userService.registerUser("Not", "Staff", "new@example.com", "their-password", "0771234567");
        ReflectionTestUtils.setField(staffAccounts, "admins", List.of("new@example.com"));

        staffAccounts.run(null);

        User user = userRepo.findByEmail("new@example.com");
        assertEquals(Role.ADMIN, user.getRole());
        assertFalse(new BCryptPasswordEncoder().matches("their-password", user.getPassword()));
        assertFalse(userService.isRefreshTokenStillValid("new@example.com", before));

        String password = user.getPassword();
        staffAccounts.run(null);
        assertEquals(password, userRepo.findByEmail("new@example.com").getPassword());
    }
}
