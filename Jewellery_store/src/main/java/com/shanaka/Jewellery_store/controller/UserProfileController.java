package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.*;
import com.shanaka.Jewellery_store.model.UserPrincipal;
import com.shanaka.Jewellery_store.service.UserProfileService;
import com.shanaka.Jewellery_store.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserProfileController {

    private final UserProfileService userProfileService;
    private final UserService userService;

    public UserProfileController(
            UserProfileService userProfileService,
            UserService userService
    ) {
        this.userProfileService = userProfileService;
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserProfileDto> getProfile(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(userProfileService.getProfile(principal.getUser().getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserProfileDto> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateUserProfileReqDto request
    ) {
        return ResponseEntity.ok(userProfileService.updateProfile(principal.getUser().getId(), request));
    }

    @GetMapping("/delivery-info")
    public ResponseEntity<DeliveryInfoDto> getDeliveryInfo(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(userProfileService.getDeliveryInfo(principal.getUser().getId()));
    }

    public record LogoutResponse(String message) {}

    @PostMapping("/logout")
    public ResponseEntity<LogoutResponse> logout(@AuthenticationPrincipal UserPrincipal principal) {
        Long userId = (principal != null && principal.getUser() != null)
                ? principal.getUser().getId()
                : null;
        userService.logoutUser(userId);
        return ResponseEntity.ok(new LogoutResponse("Logged out successfully"));
    }

    @PutMapping("/delivery-info")
    public ResponseEntity<DeliveryInfoDto> saveOrUpdateDeliveryInfo(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody DeliveryInfoReqDto request
    ) {
        return ResponseEntity.ok(
                userProfileService.saveOrUpdateDeliveryInfo(principal.getUser().getId(), request)
        );
    }

    @GetMapping("/orders")
    public ResponseEntity<List<UserOrderHistoryDto>> getOrderHistory(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(userProfileService.getOrderHistory(principal.getUser().getId()));
    }


}