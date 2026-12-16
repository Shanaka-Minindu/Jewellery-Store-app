package com.shanaka.Jewellery_store.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminReviewResDto {
    private Long id;
    private Long productId;
    private String productTitle;
    private String productImage;
    private String reviewerName;
    private String phone;
    private Integer rating;
    private String comment;
    private boolean verified;
    private LocalDateTime createdAt;
}