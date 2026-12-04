package com.shanaka.Jewellery_store.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserOrderItemDto {
    private Long id;
    private Long productId;
    private String title;
    private String imageUrl;
    private String variantColor;
    private String variantSize;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal sellingPrice;
    private BigDecimal discountedBasePrice;
    private Integer discountPercent;
    private Long packageOptionId;
    private String packageCategoryTitle;
    private String packageName;
    private String packageImage;
    private BigDecimal packageExtraPrice;
    private String frontMessage;
    private String backMessage;
    private String additionalNotes;
    private BigDecimal customMessageExtraPrice;
    private String uploadedImageUrl;
}