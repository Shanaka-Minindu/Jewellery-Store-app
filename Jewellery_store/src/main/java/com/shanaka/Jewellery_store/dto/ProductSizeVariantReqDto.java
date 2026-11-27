package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class ProductSizeVariantReqDto {
    private String size; // e.g., "6", "7", "8", or "FREE SIZE"

    @NotBlank(message = "Item code is required")
    private String itemCode;

    @NotNull(message = "Quantity is required")
    @Min(value = 0, message = "Quantity cannot be negative")
    private Integer quantity;

    @NotNull(message = "Selling price is required")
    private BigDecimal sellingPrice;

    private BigDecimal cost;
    private BigDecimal discount;
    private BigDecimal salePrice;

    @JsonProperty("isPrimary")
    private boolean primary;
}