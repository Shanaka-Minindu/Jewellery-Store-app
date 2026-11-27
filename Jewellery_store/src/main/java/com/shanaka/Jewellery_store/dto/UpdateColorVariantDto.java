package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class UpdateColorVariantDto {
    private Long id; // null for new color variant
    private Long colorId;

    @JsonProperty("isPrimary")
    private boolean primary;

    private List<UpdateImageDto> images = new ArrayList<>();
    private List<UpdateSizeVariantDto> sizes = new ArrayList<>();
}