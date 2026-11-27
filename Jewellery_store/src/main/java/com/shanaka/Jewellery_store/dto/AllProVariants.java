package com.shanaka.Jewellery_store.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class AllProVariants {
    private Long id; // Color variant ID
    private Long colorId;
    private String colorName;
    private String colorCode;
    private boolean primary;
    private List<AllProSizeVariantDto> sizes;
}