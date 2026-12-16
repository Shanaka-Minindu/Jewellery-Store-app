package com.shanaka.Jewellery_store.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminCreateReviewReqDto {

    @NotNull(message = "Product ID is required")
    private Long productId;

    @NotBlank(message = "Reviewer name is required")
    @Size(max = 120, message = "Reviewer name must be at most 120 characters")
    private String reviewerName;

    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be at least 1 star")
    @Max(value = 5, message = "Rating cannot exceed 5 stars")
    private Integer rating;

    @NotBlank(message = "Review comment is required")
    @Size(max = 2000, message = "Review comment must be 2000 characters or less")
    private String comment;

    private Boolean verified;
}