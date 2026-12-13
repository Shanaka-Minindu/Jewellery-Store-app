package com.shanaka.Jewellery_store.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CheckoutOrderItemReqDto {
    private Long productId;
    private Long variantId;
    private String itemCode;
    private String variantColor;
    private String variantSize;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal basePrice;
    private BigDecimal sellingPrice;
    private BigDecimal salePrice;
    private BigDecimal discountPercent;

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

    @Builder.Default
    private List<String> uploadedImageUrls = new ArrayList<>();
}