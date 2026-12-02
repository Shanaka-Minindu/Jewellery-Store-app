package com.shanaka.Jewellery_store.dto;

import com.shanaka.Jewellery_store.model.Gender;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PackageCategoryReqDto {
    private String title;
    private Gender gender;
    private List<PackageOptionDto> options;
}