package com.shanaka.Jewellery_store.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockAlarmItemDto {
    private Long sizeVariantId;
    private Long colorVariantId;
    private Long productId;
    private String productTitle;
    private String productImage;
    private String colorName;
    private String colorCode;
    private String size;
    private String itemCode;
    private Integer availableQuantity;
    private BigDecimal sellingPrice;
    private BigDecimal effectivePrice;
    private boolean outOfStock;
}