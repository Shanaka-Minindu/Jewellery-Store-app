package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.shanaka.Jewellery_store.model.ForUnder;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;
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
    private ForUnder productUnderFor;
    private List<Long> packageCategoryIds = new ArrayList<>();

    @JsonProperty("isNewArrival")
    private boolean newArrival;

    @JsonProperty("isHidden")
    private boolean hidden;

    @JsonProperty("allowFrontMessage")
    private boolean allowFrontMessage;

    @JsonProperty("allowBackMessage")
    private boolean allowBackMessage;

    private String aboutPackaging;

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

    @AssertTrue(message = "Front side message title is required when front side message is enabled")
    public boolean isFrontTitleValid() {
        return !allowFrontMessage || (frontMessageTitle != null && !frontMessageTitle.isBlank());
    }

    @AssertTrue(message = "Back side message title is required when back side message is enabled")
    public boolean isBackTitleValid() {
        return !allowBackMessage || (backMessageTitle != null && !backMessageTitle.isBlank());
    }

    @AssertTrue(message = "Upload image title is required when image upload is enabled")
    public boolean isUploadImageTitleValid() {
        return !allowImageUpload || (uploadImageTitle != null && !uploadImageTitle.isBlank());
    }

    @AssertTrue(message = "Additional notes title is required when additional notes is enabled")
    public boolean isAdditionalNotesTitleValid() {
        return !allowAdditionalNotes || (additionalNotesTitle != null && !additionalNotesTitle.isBlank());
    }

    @AssertTrue(message = "About packaging description is required when any personalization option is enabled")
    public boolean isAboutPackagingValid() {
        boolean anyPersonalization = allowFrontMessage || allowBackMessage || allowImageUpload || allowAdditionalNotes;
        return !anyPersonalization || (aboutPackaging != null && !aboutPackaging.isBlank());
    }

    @Min(value = 0, message = "Allowed custom image count must be 0 or greater")
    private Integer allowedCustomImageCount;

    @AssertTrue(message = "Allowed custom image count must be at least 1 when image upload is enabled")
    public boolean isAllowedCustomImageCountValid() {
        if (!allowImageUpload) {
            return true;
        }
        int effectiveCount = (allowedCustomImageCount == null) ? 1 : allowedCustomImageCount;
        return effectiveCount >= 1;
    }
}