package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.CreateReviewReqDto;
import com.shanaka.Jewellery_store.dto.PaginatedReviewResDto;
import com.shanaka.Jewellery_store.dto.PurchasedProductItemDto;
import com.shanaka.Jewellery_store.dto.ReviewResDto;
import com.shanaka.Jewellery_store.model.UserPrincipal;
import com.shanaka.Jewellery_store.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping("/products/{productId}/reviews")
    public ResponseEntity<PaginatedReviewResDto> getProductReviews(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size
    ) {
        return ResponseEntity.ok(reviewService.getReviewsByProduct(productId, page, size));
    }

    @PostMapping("/reviews")
    public ResponseEntity<ReviewResDto> createReview(
            @Valid @RequestBody CreateReviewReqDto request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        ReviewResDto created = reviewService.createReview(request, principal);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/reviews/purchased-products")
    public ResponseEntity<List<PurchasedProductItemDto>> getGuestPurchasedProducts(
            @RequestParam String phone
    ) {
        return ResponseEntity.ok(reviewService.getPurchasedProductsByPhone(phone));
    }
}