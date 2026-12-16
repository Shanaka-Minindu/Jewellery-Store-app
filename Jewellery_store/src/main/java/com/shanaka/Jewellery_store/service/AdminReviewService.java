package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.AdminCreateReviewReqDto;
import com.shanaka.Jewellery_store.dto.AdminReviewResDto;
import com.shanaka.Jewellery_store.dto.AdminUpdateReviewReqDto;
import com.shanaka.Jewellery_store.model.Product;
import com.shanaka.Jewellery_store.model.ProductColorVariant;
import com.shanaka.Jewellery_store.model.ProductImage;
import com.shanaka.Jewellery_store.model.Review;
import com.shanaka.Jewellery_store.repo.ProductRepo;
import com.shanaka.Jewellery_store.repo.ReviewRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepo productRepository;

    @Transactional(readOnly = true)
    public Page<AdminReviewResDto> getReviews(Long productId, Integer rating, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);

        Integer validRating = (rating != null && rating >= 1 && rating <= 5) ? rating : null;
        Pageable pageable = PageRequest.of(safePage, safeSize);

        return reviewRepository
                .findAdminFilteredReviews(productId, validRating, pageable)
                .map(this::toAdminDto);
    }

    @Transactional
    public AdminReviewResDto createReview(AdminCreateReviewReqDto dto) {
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() -> new EntityNotFoundException("Product not found with id: " + dto.getProductId()));

        Review review = Review.builder()
                .user(null)
                .phone(null)
                .reviewerName(dto.getReviewerName().trim())
                .product(product)
                .rating(dto.getRating())
                .comment(dto.getComment().trim())
                .verified(dto.getVerified() != null ? dto.getVerified() : true)
                .build();

        Review saved = reviewRepository.save(review);
        return toAdminDto(saved);
    }

    @Transactional
    public AdminReviewResDto updateReview(Long reviewId, AdminUpdateReviewReqDto dto) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new EntityNotFoundException("Review not found with id: " + reviewId));

        review.setReviewerName(dto.getReviewerName().trim());
        review.setRating(dto.getRating());
        review.setComment(dto.getComment().trim());
        if (dto.getVerified() != null) {
            review.setVerified(dto.getVerified());
        }

        Review updated = reviewRepository.save(review);
        return toAdminDto(updated);
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        if (!reviewRepository.existsById(reviewId)) {
            throw new EntityNotFoundException("Review not found with id: " + reviewId);
        }
        reviewRepository.deleteById(reviewId);
    }

    private AdminReviewResDto toAdminDto(Review review) {
        Product product = review.getProduct();
        String productTitle = product != null ? product.getTitle() : "Product";
        String productImage = resolveFirstProductImage(product);

        String resolvedName = review.getReviewerName();
        if (resolvedName == null || resolvedName.isBlank()) {
            resolvedName = "Customer";
        }

        return AdminReviewResDto.builder()
                .id(review.getId())
                .productId(product != null ? product.getId() : null)
                .productTitle(productTitle)
                .productImage(productImage)
                .reviewerName(resolvedName)
                .phone(review.getPhone())
                .rating(review.getRating())
                .comment(review.getComment())
                .verified(review.isVerified())
                .createdAt(review.getCreatedAt())
                .build();
    }

    private String resolveFirstProductImage(Product product) {
        if (product == null || product.getVariants() == null) return null;
        for (ProductColorVariant cv : product.getVariants()) {
            if (cv.getImages() != null && !cv.getImages().isEmpty()) {
                return cv.getImages().stream()
                        .filter(ProductImage::isPrimary)
                        .map(ProductImage::getImageUrl)
                        .findFirst()
                        .orElse(cv.getImages().get(0).getImageUrl());
            }
        }
        return null;
    }
}