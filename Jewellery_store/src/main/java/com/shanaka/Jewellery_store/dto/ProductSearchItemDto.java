package com.shanaka.Jewellery_store.dto;

import lombok.*;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductSearchItemDto {
    private Long id;
    private String title;
    private String productFor;
    private String imageUrl;
    private BigDecimal price;
    private boolean hidePrice;
}