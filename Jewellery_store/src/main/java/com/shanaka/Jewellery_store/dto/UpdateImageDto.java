package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateImageDto {
    private Long id; // null for new image
    private String imageUrl;

    @JsonProperty("isPrimary")
    private boolean primary;
}