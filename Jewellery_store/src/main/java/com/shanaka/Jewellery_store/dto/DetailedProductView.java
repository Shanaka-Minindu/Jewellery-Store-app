package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.shanaka.Jewellery_store.model.*;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
public class DetailedProductView {
    private Long id;
    private String title;
    private String description;
    private String videoUrl;
    private ForUnder productUnderFor;
    private boolean isNewArrival;
    private boolean hidePrice;

    @JsonProperty("isHidden")
    private boolean isHidden;

    @JsonProperty("allowFrontMessage")
    private boolean allowFrontMessage;

    @JsonProperty("allowBackMessage")
    private boolean allowBackMessage;

    @JsonProperty("customMessagePrice")
    private BigDecimal customMessagePrice;

    private String aboutPackaging;

    @JsonProperty("allowImageUpload")
    private boolean allowImageUpload;

    @JsonProperty("allowedCustomImageCount")
    private Integer allowedCustomImageCount;

    @JsonProperty("allowAdditionalNotes")
    private boolean allowAdditionalNotes;

    private String frontMessageTitle;
    private String backMessageTitle;
    private String uploadImageTitle;
    private String additionalNotesTitle;

    private Category category;



    @Builder.Default
    private List<ProductColorVariant> variants = new ArrayList<>();

    @Builder.Default
    private List<PackageCategory> packageCategories = new ArrayList<>();
}