package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.shanaka.Jewellery_store.model.Gender;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class UpdateProductRequest {
    private String title;
    private String description;
    private Gender productFor;

    @JsonProperty("isNewArrival")
    private boolean newArrival;

    @JsonProperty("hidePrice")
    private boolean hidePrice;

    private Long categoryId;
    private List<UpdateColorVariantDto> variants = new ArrayList<>();
}