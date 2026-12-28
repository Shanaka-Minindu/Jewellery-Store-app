package com.shanaka.Jewellery_store.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class AllProductsReqWithFiltersDto {
    private List<Long> categoryIds;
    private List<Long> colorIds;
    private List<String> sizes; // Optional size filter
    private boolean newArrival;
    private BigDecimal leastPrice;
    private BigDecimal maxPrice;
    private boolean saleOrDiscountItem;
    private boolean onSale; // Only products with a sale price; a percentage discount alone does not count
    private String SearchKeyWord;
    private Boolean inStock; // true: can be bought now, false: sold out in every size, null: both
    private ProductSort sort; // null: in the order products were added
    private Integer productsPerPage;
    private Integer pageNumber;
}