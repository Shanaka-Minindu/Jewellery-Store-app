package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.*;
import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.repo.OrderRepo;
import com.shanaka.Jewellery_store.repo.ProductRepo;
import com.shanaka.Jewellery_store.repo.ReviewRepo;
import com.shanaka.Jewellery_store.repo.ReviewRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepo productRepository;

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private ReviewRepo reviewRepo;

    @Transactional(readOnly = true)
    public PaginatedReviewResDto getReviewsByProduct(Long productId, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);

        Pageable pageable = PageRequest.of(safePage, safeSize);
        Page<Review> reviewPage = reviewRepository.findByProductIdOrderByCreatedAtDesc(productId, pageable);

        List<ReviewResDto> items = reviewPage.getContent().stream()
                .map(this::toDto)
                .toList();

        Double avg = reviewRepository.getAverageRatingByProductId(productId);
        double roundedAvg = avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0;

        return PaginatedReviewResDto.builder()
                .reviews(items)
                .pageCount(Math.max(1, reviewPage.getTotalPages()))
                .currentPage(safePage + 1)
                .totalElements(reviewPage.getTotalElements())
                .averageRating(roundedAvg)
                .build();
    }

    @Transactional
    public ReviewResDto createReview(CreateReviewReqDto dto, UserPrincipal principal) {
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() -> new EntityNotFoundException("Product not found"));

        User authenticatedUser = (principal != null) ? principal.getUser() : null;
        String normalizedPhone = (dto.getPhone() != null && !dto.getPhone().isBlank())
                ? dto.getPhone().trim()
                : null;

        if (authenticatedUser == null && normalizedPhone == null) {
            throw new IllegalArgumentException(
                    "Please sign in or provide a valid phone number (07XXXXXXXX) to submit a review."
            );
        }

        if (authenticatedUser != null) {
            if (reviewRepository.existsByUserIdAndProductId(authenticatedUser.getId(), product.getId())) {
                throw new IllegalStateException("You have already submitted a review for this product.");
            }
        } else {
            if (!normalizedPhone.matches("^07\\d{8}$")) {
                throw new IllegalArgumentException("Phone number must start with 07 and contain 10 digits.");
            }
            if (reviewRepository.existsByPhoneAndProductId(normalizedPhone, product.getId())) {
                throw new IllegalStateException("A review has already been submitted with this phone number.");
            }
        }

        String displayName = resolveReviewerName(dto.getReviewerName(), authenticatedUser, normalizedPhone);

        Review review = Review.builder()
                .user(authenticatedUser)
                .phone(normalizedPhone != null ? normalizedPhone : (authenticatedUser != null ? authenticatedUser.getPhone() : null))
                .reviewerName(displayName)
                .product(product)
                .rating(dto.getRating())
                .comment(dto.getComment().trim())
                .verified(authenticatedUser != null)
                .build();

        Review saved = reviewRepository.save(review);
        return toDto(saved);
    }

    private String resolveReviewerName(String providedName, User user, String phone) {
        if (providedName != null && !providedName.isBlank()) {
            return providedName.trim();
        }
        if (user != null) {
            String full = ((user.getFirstName() != null ? user.getFirstName() : "") + " " +
                    (user.getLastName() != null ? user.getLastName() : "")).trim();
            return full.isEmpty() ? user.getEmail() : full;
        }
        if (phone != null && phone.length() == 10) {
            return "Customer (" + phone.substring(0, 4) + "***" + phone.substring(7) + ")";
        }
        return "Guest Customer";
    }

    private ReviewResDto toDto(Review review) {
        String name = review.getReviewerName();
        if (name == null || name.isBlank()) {
            if (review.getUser() != null) {
                name = ((review.getUser().getFirstName() != null ? review.getUser().getFirstName() : "") + " " +
                        (review.getUser().getLastName() != null ? review.getUser().getLastName() : "")).trim();
            } else {
                name = "Guest Customer";
            }
        }

        return ReviewResDto.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .reviewerName(name)
                .rating(review.getRating())
                .comment(review.getComment())
                .verified(review.isVerified())
                .createdAt(review.getCreatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public List<PurchasedProductItemDto> getPurchasedProductsForUser(Long userId) {
        List<Order> orders = orderRepo.findByUserIdOrderByCreatedAtDesc(userId);
        return extractUniquePurchasedProducts(orders, userId, null);
    }

    @Transactional(readOnly = true)
    public List<PurchasedProductItemDto> getPurchasedProductsByPhone(String phone) {
        String normalizedPhone = phone != null ? phone.trim() : "";
        if (!normalizedPhone.matches("^07\\d{8}$")) {
            throw new IllegalArgumentException("Phone number must start with 07 and contain 10 digits.");
        }
        List<Order> orders = orderRepo.findByPhoneOrderByCreatedAtDesc(normalizedPhone);
        return extractUniquePurchasedProducts(orders, null, normalizedPhone);
    }

    private List<PurchasedProductItemDto> extractUniquePurchasedProducts(
            List<Order> orders,
            Long userId,
            String phone
    ) {
        Map<Long, PurchasedProductItemDto> uniqueProducts = new LinkedHashMap<>();

        for (Order order : orders) {
            if (order.getOrderItems() == null) continue;

            for (OrderItem orderItem : order.getOrderItems()) {
                Product product = orderItem.getProduct();
                if (product == null || product.getId() == null) continue;

                Long productId = product.getId();
                if (uniqueProducts.containsKey(productId)) continue;

                boolean alreadyReviewed = false;
                if (userId != null) {
                    alreadyReviewed = reviewRepo.existsByUserIdAndProductId(userId, productId);
                }
                if (!alreadyReviewed && phone != null) {
                    alreadyReviewed = reviewRepo.existsByPhoneAndProductId(phone, productId);
                }

                uniqueProducts.put(productId, PurchasedProductItemDto.builder()
                        .productId(productId)
                        .title(resolveProductTitle(product))
                        .imageUrl(resolveFirstProductImage(product))
                        .alreadyReviewed(alreadyReviewed)
                        .build());
            }
        }

        return new ArrayList<>(uniqueProducts.values());
    }

    private String resolveProductTitle(Product product) {
        // Replace with product.getTitle() or product.getName() according to your Product entity
        try {
            var method = product.getClass().getMethod("getTitle");
            Object val = method.invoke(product);
            if (val != null) return val.toString();
        } catch (Exception ignored) {
        }
        return "Product #" + product.getId();
    }

    private String resolveFirstProductImage(Product product) {
        // Adjust if your Product entity stores images under a specific getter (e.g., getImages() or getProductVariants())
        try {
            var method = product.getClass().getMethod("getImages");
            Object val = method.invoke(product);
            if (val instanceof List<?> list && !list.isEmpty()) {
                Object first = list.get(0);
                if (first instanceof String s) return s;
                if (first != null) {
                    var urlMethod = first.getClass().getMethod("getImageUrl");
                    Object url = urlMethod.invoke(first);
                    if (url != null) return url.toString();
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    @Transactional(readOnly = true)
    public ReviewCarouselResDto getTopReviewsCarousel() {
        List<Review> randomReviews = reviewRepository.findRandomTopReviews();

        List<ReviewCarouselResDto.ReviewCarouselItemDto> items = randomReviews.stream()
                .map(this::toCarouselItemDto)
                .toList();

        Double avg = reviewRepository.getOverallAverageRating();
        double roundedAvg = avg != null ? Math.round(avg * 100.0) / 100.0 : 4.59;
        long totalCount = reviewRepository.countVisibleReviews();

        return ReviewCarouselResDto.builder()
                .averageRating(roundedAvg)
                .totalReviewsCount(totalCount)
                .reviews(items)
                .build();
    }

    private ReviewCarouselResDto.ReviewCarouselItemDto toCarouselItemDto(Review review) {
        Product product = review.getProduct();
        String name = review.getReviewerName();
        if (name == null || name.isBlank()) {
            if (review.getUser() != null) {
                name = ((review.getUser().getFirstName() != null ? review.getUser().getFirstName() : "") + " " +
                        (review.getUser().getLastName() != null ? review.getUser().getLastName() : "")).trim();
            }
            if (name == null || name.isBlank()) {
                name = "Anonymous";
            }
        }

        String productTitle = "Product";
        String productFor = "UNISEX";
        Long productId = null;
        if (product != null) {
            productId = product.getId();
            productFor = product.getProductUnderFor() != null ? product.getProductUnderFor().name() : "UNISEX";
            try {
                var m = product.getClass().getMethod("getTitle");
                Object val = m.invoke(product);
                if (val != null) productTitle = val.toString();
            } catch (Exception ignored) {
            }
        }

        return ReviewCarouselResDto.ReviewCarouselItemDto.builder()
                .id(review.getId())
                .productId(productId)
                .productTitle(productTitle)
                .productFor(productFor)
                .reviewerName(name)
                .rating(review.getRating())
                .comment(review.getComment())
                .verified(review.isVerified())
                .createdAt(review.getCreatedAt())
                .build();
    }

}