package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ProductColorReqDto {
    @NotNull(message = "Color ID is required")
    private Long colorId;

    @JsonProperty("isPrimary")
    private boolean primary;

    // Images belong to this color
    @Valid
    private List<ProductImageReqDto> images;

    // Sizes belong to this color
    @NotEmpty(message = "At least one size variant is required for this color")
    @Valid
    private List<ProductSizeVariantReqDto> sizes;
}