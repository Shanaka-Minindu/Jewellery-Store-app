package com.shanaka.Jewellery_store.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateReviewReqDto {

    @NotNull(message = "Product ID is required")
    private Long productId;

    private String reviewerName;

    // Optional when logged in; required for guest reviews (07XXXXXXXX)
    @Pattern(regexp = "^07\\d{8}$", message = "Phone number must start with 07 and contain 10 digits")
    private String phone;

    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be at least 1 star")
    @Max(value = 5, message = "Rating cannot exceed 5 stars")
    private Integer rating;

    @NotBlank(message = "Review comment is required")
    @Size(max = 2000, message = "Review comment must be 2000 characters or less")
    private String comment;
}