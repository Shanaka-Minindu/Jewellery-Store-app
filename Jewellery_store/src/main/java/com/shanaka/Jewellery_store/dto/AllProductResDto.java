package com.shanaka.Jewellery_store.dto;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class AllProductResDto {
    private Long id;
    private String title;
    private boolean newArrival;
    private boolean hidePrice;
    private boolean hidden;
    private AllProductImageDto primaryImg;
    private AllProductImageDto secondaryImg;
    private List<AllProVariants> allProVariants;
}