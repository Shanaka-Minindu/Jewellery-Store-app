package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.AdminCreateReviewReqDto;
import com.shanaka.Jewellery_store.dto.AdminReviewResDto;
import com.shanaka.Jewellery_store.dto.AdminUpdateReviewReqDto;
import com.shanaka.Jewellery_store.service.AdminReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/reviews")
@RequiredArgsConstructor
public class AdminReviewController {

    private final AdminReviewService adminReviewService;

    @GetMapping
    public ResponseEntity<Page<AdminReviewResDto>> getReviews(
            @RequestParam(required = false) Long productId,
            @RequestParam(required = false) Integer rating,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size
    ) {
        return ResponseEntity.ok(adminReviewService.getReviews(productId, rating, page, size));
    }

    @PostMapping
    public ResponseEntity<AdminReviewResDto> createReview(
            @Valid @RequestBody AdminCreateReviewReqDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminReviewService.createReview(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdminReviewResDto> updateReview(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateReviewReqDto request
    ) {
        return ResponseEntity.ok(adminReviewService.updateReview(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        adminReviewService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }
}