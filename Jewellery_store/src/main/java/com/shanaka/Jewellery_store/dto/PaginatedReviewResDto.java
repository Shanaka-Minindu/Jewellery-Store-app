package com.shanaka.Jewellery_store.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaginatedReviewResDto {
    private List<ReviewResDto> reviews;
    private int pageCount;
    private int currentPage;
    private long totalElements;
    private double averageRating;
}