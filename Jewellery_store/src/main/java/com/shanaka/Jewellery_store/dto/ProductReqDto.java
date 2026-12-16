package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.shanaka.Jewellery_store.model.ForUnder;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class ProductReqDto {
    @NotBlank(message = "Product title is required")
    @Size(max = 150, message = "Product title must be 150 characters or fewer")
    private String title;

    @Size(max = 5000, message = "Product description is too long")
    private String description;

    private String videoUrl;

    private List<Long> packageCategoryIds;

    @NotNull(message = "Product gender target is required")
    @JsonAlias("productFor")
    private ForUnder productUnderFor;

    @JsonProperty("isHidden")
    private boolean hidden;

    @JsonProperty("allowFrontMessage")
    private boolean allowFrontMessage;

    @JsonProperty("allowBackMessage")
    private boolean allowBackMessage;

    @PositiveOrZero(message = "Custom message price must be 0 or greater")
    @JsonProperty("customMessagePrice")
    private BigDecimal customMessagePrice;

    @JsonProperty("allowImageUpload")
    private boolean allowImageUpload;

    @Min(value = 0, message = "Allowed custom image count must be 0 or greater")
    @Max(value = 20, message = "Allowed custom image count must be 20 or fewer")
    @JsonProperty("allowedCustomImageCount")
    private Integer allowedCustomImageCount;

    @JsonProperty("allowAdditionalNotes")
    private boolean allowAdditionalNotes;

    @Size(max = 150, message = "Front message title must be 150 characters or fewer")
    private String frontMessageTitle;

    @Size(max = 150, message = "Back message title must be 150 characters or fewer")
    private String backMessageTitle;

    @Size(max = 150, message = "Upload image title must be 150 characters or fewer")
    private String uploadImageTitle;

    @Size(max = 150, message = "Additional notes title must be 150 characters or fewer")
    private String additionalNotesTitle;

    @Size(max = 2000, message = "About packaging must be 2000 characters or fewer")
    private String aboutPackaging;

    @JsonProperty("isNewArrival")
    private boolean newArrival;

    @JsonProperty("hidePrice")
    private boolean hidePrice;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    @NotEmpty(message = "At least one product color variant is required")
    @Valid
    private List<ProductColorReqDto> colors;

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

    @AssertTrue(message = "Allowed custom image count must be at least 1 when image upload is enabled")
    public boolean isAllowedCustomImageCountValid() {
        if (!allowImageUpload) {
            return true;
        }
        return allowedCustomImageCount != null && allowedCustomImageCount >= 1;
    }
}