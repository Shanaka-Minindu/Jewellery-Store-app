package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.RefreshRequestDto;
import com.shanaka.Jewellery_store.dto.UserReqDto;
import com.shanaka.Jewellery_store.model.Role;
import com.shanaka.Jewellery_store.model.User;
import com.shanaka.Jewellery_store.model.UserPrincipal;
import com.shanaka.Jewellery_store.model.UserResponseDto;
import com.shanaka.Jewellery_store.service.JwtService;
import com.shanaka.Jewellery_store.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import java.util.Map;

@RestController
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Value("${app.google.client-id:}")
    private String googleClientId;

    private final RestClient restClient = RestClient.create();

    @PostMapping("/register")
    public ResponseEntity<UserResponseDto> userRegister(@RequestBody UserReqDto userReqDto) {
        User user = userService.registerUser(
                userReqDto.getFirstName(),
                userReqDto.getLastName(),
                userReqDto.getEmail(),
                userReqDto.getPassword(),
                userReqDto.getPhone()
        );

        String accessToken = jwtService.generateToken(Math.toIntExact(user.getId()), user.getEmail(), user.getRole());
        String refreshToken = jwtService.generateRefreshToken(Math.toIntExact(user.getId()), user.getEmail(), user.getRole());

        UserResponseDto userResponseDto = UserResponseDto.builder()
                .role(user.getRole())
                .token(accessToken)
                .refreshToken(refreshToken)
                .email(user.getEmail())
                .phone(user.getPhone())
                .message("User Registration Success")
                .build();

        return new ResponseEntity<>(userResponseDto, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponseDto> userLogin(@RequestBody UserReqDto userReqDto) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(userReqDto.getEmail(), userReqDto.getPassword())
        );

        if (authentication.isAuthenticated()) {
            UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();

            String email = userPrincipal.getUser().getEmail();
            Role role = userPrincipal.getUser().getRole();
            Integer userId = Math.toIntExact(userPrincipal.getUser().getId());

            String accessToken = jwtService.generateToken(userId, email, role);
            String refreshToken = jwtService.generateRefreshToken(userId, email, role);

            UserResponseDto userResponseDto = UserResponseDto.builder()
                    .role(role)
                    .message("Login Success")
                    .email(email)
                    .refreshToken(refreshToken)
                    .token(accessToken)
                    .build();

            return new ResponseEntity<>(userResponseDto, HttpStatus.OK);
        }

        throw new RuntimeException("Please check your credentials");
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<UserResponseDto> refreshToken(@RequestBody RefreshRequestDto requestDto) {
        String refreshToken = requestDto.getRefreshToken();

        if (refreshToken != null && jwtService.isRefreshToken(refreshToken)) {
            String userName = jwtService.extractEmail(refreshToken);
            Integer userId = jwtService.extractUserId(refreshToken);
            String roleStr = jwtService.extractUserRole(refreshToken);
            Role role = Role.valueOf(roleStr);

            String newAccessToken = jwtService.generateToken(userId, userName, role);

            UserResponseDto responseDto = UserResponseDto.builder()
                    .email(userName)
                    .role(role)
                    .token(newAccessToken)
                    .refreshToken(refreshToken)
                    .message("Token Refreshed Successfully")
                    .build();

            return new ResponseEntity<>(responseDto, HttpStatus.OK);
        }

        return new ResponseEntity<>(HttpStatus.UNAUTHORIZED);
    }

    @PostMapping("/auth/google")
    public ResponseEntity<UserResponseDto> googleAuth(@RequestBody GoogleAuthRequest request) {
        String credential = request != null ? request.credential() : null;
        if (credential == null || credential.isBlank()) {
            return ResponseEntity.badRequest().build();
        }

        if (googleClientId == null || googleClientId.isBlank()) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }

        @SuppressWarnings("unchecked")
        Map<String, Object> tokenInfo = restClient.get()
                .uri("https://oauth2.googleapis.com/tokeninfo?id_token={idToken}", credential)
                .retrieve()
                .body(Map.class);

        if (tokenInfo == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String aud = String.valueOf(tokenInfo.getOrDefault("aud", ""));
        String email = String.valueOf(tokenInfo.getOrDefault("email", ""));
        String emailVerified = String.valueOf(tokenInfo.getOrDefault("email_verified", "false"));
        String givenName = (String) tokenInfo.get("given_name");
        String familyName = (String) tokenInfo.get("family_name");

        if (!googleClientId.equals(aud) || email.isBlank() || !"true".equalsIgnoreCase(emailVerified)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.loginOrRegisterWithGoogle(email, givenName, familyName);

        Integer userId = Math.toIntExact(user.getId());
        String accessToken = jwtService.generateToken(userId, user.getEmail(), user.getRole());
        String refreshToken = jwtService.generateRefreshToken(userId, user.getEmail(), user.getRole());

        UserResponseDto responseDto = UserResponseDto.builder()
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .token(accessToken)
                .refreshToken(refreshToken)
                .message("Google Authentication Success")
                .build();

        return ResponseEntity.ok(responseDto);
    }

    public record GoogleAuthRequest(String credential) {
    }
}