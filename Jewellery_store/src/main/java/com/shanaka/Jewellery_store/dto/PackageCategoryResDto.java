package com.shanaka.Jewellery_store.dto;

import com.shanaka.Jewellery_store.model.ForUnder;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PackageCategoryResDto {
    private Long id;
    private String title;
    private ForUnder forUnder;
    private int productCount;
    private List<PackageOptionDto> options;
}