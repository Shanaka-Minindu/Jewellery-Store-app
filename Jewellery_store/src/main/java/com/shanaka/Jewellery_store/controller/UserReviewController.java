package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.PurchasedProductItemDto;
import com.shanaka.Jewellery_store.model.UserPrincipal;
import com.shanaka.Jewellery_store.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/user/reviews")
@RequiredArgsConstructor
public class UserReviewController {

    private final ReviewService reviewService;

    @GetMapping("/purchased-products")
    public ResponseEntity<List<PurchasedProductItemDto>> getMyPurchasedProducts(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        if (principal == null || principal.getUser() == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(reviewService.getPurchasedProductsForUser(principal.getUser().getId()));
    }
}