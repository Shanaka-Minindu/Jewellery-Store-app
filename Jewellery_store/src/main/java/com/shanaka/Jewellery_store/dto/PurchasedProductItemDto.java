package com.shanaka.Jewellery_store.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PurchasedProductItemDto {
    private Long productId;
    private String title;
    private String imageUrl;
    private boolean alreadyReviewed;
}