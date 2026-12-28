package com.shanaka.Jewellery_store.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevalidatedCartItemDto {
    private Long variantId; // ProductSizeVariant ID
    private Long productId;
    private String productTitle;
    private String colorName;
    private String colorCode;
    private String size;
    private String itemCode;
    private String imageUrl;
    private BigDecimal sellingPrice;
    private BigDecimal salePrice;
    private BigDecimal discount;
    private BigDecimal effectivePrice;
    private BigDecimal customMessagePrice; // Charged once per unit when there is a message or image
    private Map<Long, BigDecimal> packagePrices; // Package option ID to its extra price
    private Integer availableQuantity;
    private boolean available;
    private boolean hidePrice;
}