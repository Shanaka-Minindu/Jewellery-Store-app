package com.shanaka.Jewellery_store.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewCarouselResDto {
    private double averageRating;
    private long totalReviewsCount;
    private List<ReviewCarouselItemDto> reviews;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReviewCarouselItemDto {
        private Long id;
        private Long productId;
        private String productTitle;
        private String productFor;
        private String reviewerName;
        private Integer rating;
        private String comment;
        private boolean verified;
        private LocalDateTime createdAt;
    }
}