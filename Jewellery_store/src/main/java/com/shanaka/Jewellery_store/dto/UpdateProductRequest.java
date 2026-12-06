package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.shanaka.Jewellery_store.model.Gender;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class UpdateProductRequest {
    private String title;
    private String description;
    private String videoUrl;
    private Gender productFor;
    private List<Long> packageCategoryIds = new ArrayList<>();

    @JsonProperty("isNewArrival")
    private boolean newArrival;

    @JsonProperty("isHidden")
    private boolean hidden;

    @JsonProperty("allowFrontMessage")
    private boolean allowFrontMessage;

    @JsonProperty("allowBackMessage")
    private boolean allowBackMessage;

    private BigDecimal customMessagePrice;

    @JsonProperty("allowImageUpload")
    private boolean allowImageUpload;

    @JsonProperty("allowAdditionalNotes")
    private boolean allowAdditionalNotes;

    private String frontMessageTitle;
    private String backMessageTitle;
    private String uploadImageTitle;
    private String additionalNotesTitle;

    @JsonProperty("hidePrice")
    private boolean hidePrice;

    private Long categoryId;
    private List<UpdateColorVariantDto> variants = new ArrayList<>();
}