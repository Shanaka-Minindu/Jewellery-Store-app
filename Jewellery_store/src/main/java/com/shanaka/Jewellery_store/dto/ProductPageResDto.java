package com.shanaka.Jewellery_store.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class ProductPageResDto {
    private List<AllProductResDto> products;
    private long totalProducts;
    private int totalPages;
}
