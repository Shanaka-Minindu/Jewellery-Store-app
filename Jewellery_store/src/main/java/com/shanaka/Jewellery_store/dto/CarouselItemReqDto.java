package com.shanaka.Jewellery_store.dto;

import com.shanaka.Jewellery_store.model.CarouselMediaType;
import com.shanaka.Jewellery_store.model.CarouselTextAlign;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CarouselItemReqDto {

    @Size(max = 220)
    private String topText;

    @NotBlank(message = "Main title is required")
    @Size(max = 160)
    private String mainTitle;

    @Size(max = 500)
    private String subHeading;

    @Size(max = 60)
    private String buttonText;

    @Size(max = 500)
    private String redirectPath;

    private CarouselMediaType mediaType;

    @NotBlank(message = "Media URL is required")
    private String mediaUrl;

    private CarouselTextAlign textAlign;

    @Size(max = 80)
    private String topTextFontStyle;

    @Size(max = 80)
    private String titleFontStyle;

    @Size(max = 80)
    private String subHeadingFontStyle;

    @Size(max = 20)
    private String topTextFontSize;

    @Size(max = 20)
    private String titleFontSize;

    @Size(max = 20)
    private String subHeadingFontSize;

    @Size(max = 30)
    private String topTextColor;

    @Size(max = 30)
    private String titleColor;

    @Size(max = 30)
    private String subHeadingColor;

    @Size(max = 30)
    private String buttonBgColor;

    @Size(max = 30)
    private String buttonTextColor;

    private Integer sortOrder;

    private Boolean isActive;
}