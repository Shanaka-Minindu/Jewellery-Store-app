package com.shanaka.Jewellery_store.dto;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PackageOptionDto {
    private Long id;
    private String name;
    private String imageUrl;
    private BigDecimal price;
}