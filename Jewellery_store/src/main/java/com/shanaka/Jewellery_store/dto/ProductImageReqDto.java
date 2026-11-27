package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProductImageReqDto {
    @NotBlank(message = "Image URL is required")
    private String imageUrl;

    @JsonProperty("isPrimary")
    private boolean primary;
}