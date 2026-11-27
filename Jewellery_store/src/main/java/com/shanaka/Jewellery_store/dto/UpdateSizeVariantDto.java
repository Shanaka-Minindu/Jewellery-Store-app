package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class UpdateSizeVariantDto {
    private Long id; // null for new size variant
    private String size;
    private String itemCode;
    private Integer quantity;
    private BigDecimal sellingPrice;
    private BigDecimal cost;
    private BigDecimal discount;
    private BigDecimal salePrice;

    @JsonProperty("isPrimary")
    private boolean primary;
}