package com.shanaka.Jewellery_store.dto;

import com.shanaka.Jewellery_store.model.ForUnder;
import com.shanaka.Jewellery_store.model.ForUnder;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CategoryResDto {
    private Long id;
    private String title;
    private ForUnder forUnder;
    private int productCount;
}
