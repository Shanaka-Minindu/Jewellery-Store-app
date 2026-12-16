package com.shanaka.Jewellery_store.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.shanaka.Jewellery_store.model.CarouselMediaType;
import com.shanaka.Jewellery_store.model.CarouselTextAlign;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CarouselItemResDto {
    private Long id;
    private String topText;
    private String mainTitle;
    private String subHeading;
    private String buttonText;
    private String redirectPath;
    private CarouselMediaType mediaType;
    private String mediaUrl;
    private CarouselTextAlign textAlign;
    private String topTextFontStyle;
    private String titleFontStyle;
    private String subHeadingFontStyle;
    private String topTextFontSize;
    private String titleFontSize;
    private String subHeadingFontSize;
    private String topTextColor;
    private String titleColor;
    private String subHeadingColor;
    private String buttonBgColor;
    private String buttonTextColor;
    private Integer sortOrder;

    @JsonProperty("isActive")
    private boolean isActive;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}