package com.shanaka.Jewellery_store.dto;

import com.shanaka.Jewellery_store.model.ForUnder;
import com.shanaka.Jewellery_store.model.ForUnder;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PackageCategoryReqDto {
    private String title;
    private ForUnder forUnder;
    private List<PackageOptionDto> options;
}