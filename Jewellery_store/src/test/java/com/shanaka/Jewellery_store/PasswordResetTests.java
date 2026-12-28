package com.shanaka.Jewellery_store;

import com.shanaka.Jewellery_store.controller.UserController;
import com.shanaka.Jewellery_store.dto.*;
import com.shanaka.Jewellery_store.model.PasswordResetToken;
import com.shanaka.Jewellery_store.model.UserResponseDto;
import com.shanaka.Jewellery_store.repo.PasswordResetTokenRepo;
import com.shanaka.Jewellery_store.service.PasswordResetMailService;
import com.shanaka.Jewellery_store.service.PasswordResetService.ResetRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.time.Instant;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// Runs on an in-memory database, never on the real one
@ActiveProfiles("test")
@TestPropertySource("classpath:in-memory-test.properties")
@SpringBootTest
class PasswordResetTests {

    @Autowired
    private UserController controller;
    @Autowired
    private PasswordResetTokenRepo tokenRepo;
    @MockitoBean
    private PasswordResetMailService mailService;

    private String email;
    private String oldRefreshToken;

    @BeforeEach
    void registerCustomer() {
        email = UUID.randomUUID() + "@example.com";
        String phone = "07" + String.format("%08d", Math.abs(email.hashCode() % 100_000_000));
        oldRefreshToken = controller.userRegister(new UserReqDto("Test", "User", email, "old-password", phone))
                .getBody().getRefreshToken();
    }

    @Test
    void resetChangesPasswordAndLinkWorksOnce() {
        String token = requestToken();
        assertTrue(tokenRepo.findByTokenHash(token).isEmpty(), "raw token must not be stored");

        assertEquals(HttpStatus.OK, reset(token, "new-password"));
        assertThrows(AuthenticationException.class, () -> login("old-password"));
        assertNotNull(login("new-password").getToken());
        assertEquals(HttpStatus.BAD_REQUEST, reset(token, "another-password"));
    }

    @Test
    void resetRejectsOlderRefreshTokensButNotNewOnes() throws InterruptedException {
        assertEquals(HttpStatus.OK, refresh(oldRefreshToken));
        String token = requestToken();
        Thread.sleep(1100); // JWT timestamps have second precision
        reset(token, "new-password");

        assertEquals(HttpStatus.UNAUTHORIZED, refresh(oldRefreshToken));
        assertEquals(HttpStatus.OK, refresh(login("new-password").getRefreshToken()));
    }

    @Test
    void expiredLinkIsRejected() {
        String token = requestToken();
        PasswordResetToken saved = tokenRepo.findAll().stream()
                .max(java.util.Comparator.comparing(PasswordResetToken::getId)).orElseThrow();
        saved.setExpiresAt(Instant.now().minusSeconds(1));
        tokenRepo.save(saved);

        assertEquals(HttpStatus.BAD_REQUEST, reset(token, "new-password"));
        assertNotNull(login("old-password").getToken());
    }

    @Test
    void unknownEmailGetsSameAnswerAndNoMail() {
        var known = forgot(email);
        var unknown = forgot("nobody@example.com");

        assertEquals(known.getStatusCode(), unknown.getStatusCode());
        assertEquals(known.getBody(), unknown.getBody());
        verify(mailService, times(1)).sendResetLink(any());
    }

    @Test
    void repeatedRequestsSendOneMail() {
        forgot(email);
        forgot(email);
        verify(mailService, times(1)).sendResetLink(any());
    }

    @Test
    void badPasswordsAreRejectedWithoutUsingUpTheLink() {
        String token = requestToken();
        assertEquals(HttpStatus.BAD_REQUEST, reset(token, "12345"));
        assertEquals(HttpStatus.BAD_REQUEST, reset(token, "x".repeat(73)));
        assertEquals(HttpStatus.OK, reset(token, "new-password"));
    }

    private org.springframework.http.ResponseEntity<BasicResDto> forgot(String address) {
        ForgotPasswordReqDto dto = new ForgotPasswordReqDto();
        dto.setEmail(address);
        return controller.forgotPassword(dto);
    }

    private String requestToken() {
        forgot(email);
        ArgumentCaptor<ResetRequest> captor = ArgumentCaptor.forClass(ResetRequest.class);
        verify(mailService).sendResetLink(captor.capture());
        return captor.getValue().token();
    }

    private org.springframework.http.HttpStatusCode reset(String token, String password) {
        ResetPasswordReqDto dto = new ResetPasswordReqDto();
        dto.setToken(token);
        dto.setNewPassword(password);
        return controller.resetPassword(dto).getStatusCode();
    }

    private UserResponseDto login(String password) {
        return controller.userLogin(UserReqDto.builder().email(email).password(password).build()).getBody();
    }

    private org.springframework.http.HttpStatusCode refresh(String token) {
        RefreshRequestDto dto = new RefreshRequestDto();
        dto.setRefreshToken(token);
        return controller.refreshToken(dto).getStatusCode();
    }
}
