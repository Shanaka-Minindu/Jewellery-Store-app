package com.shanaka.Jewellery_store.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class AllProSizeVariantDto {
    private Long id; // Size variant ID
    private String size;
    private String itemCode;
    private Integer quantity;
    private BigDecimal sellingPrice;
    private BigDecimal discount;
    private BigDecimal salePrice;
    private boolean primary;
}