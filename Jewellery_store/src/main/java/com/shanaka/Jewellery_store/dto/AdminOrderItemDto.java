package com.shanaka.Jewellery_store.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminOrderItemDto {
    private Long id;
    private Long productId;
    private String productName;
    private String productImage;
    private String itemCode;
    private String variantColor;
    private String variantSize;
    private Integer quantity;
    private BigDecimal unitPrice;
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
    private List<String> uploadedImageUrls;
}