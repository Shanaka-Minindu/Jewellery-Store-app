package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.ProductSizeVariant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ProductSizeVariantRepo extends JpaRepository<ProductSizeVariant, Long> {

    Optional<ProductSizeVariant> findByItemCodeIgnoreCase(String itemCode);

    @Query(
            value = "SELECT sv FROM ProductSizeVariant sv " +
                    "JOIN FETCH sv.colorVariant cv " +
                    "JOIN FETCH cv.product p " +
                    "LEFT JOIN FETCH cv.color c " +
                    "WHERE sv.quantity < :threshold " +
                    "AND p.isHidden = false " +
                    "ORDER BY sv.quantity ASC, sv.id DESC",
            countQuery = "SELECT COUNT(sv) FROM ProductSizeVariant sv " +
                         "JOIN sv.colorVariant cv " +
                         "JOIN cv.product p " +
                         "WHERE sv.quantity < :threshold " +
                         "AND p.isHidden = false"
    )
    Page<ProductSizeVariant> findLowOrOutOfStockVariants(
            @Param("threshold") int threshold,
            Pageable pageable
    );

    @Query(
            "SELECT COUNT(sv) FROM ProductSizeVariant sv " +
            "JOIN sv.colorVariant cv " +
            "JOIN cv.product p " +
            "WHERE sv.quantity < :threshold " +
            "AND p.isHidden = false"
    )
    long countLowOrOutOfStockVariants(@Param("threshold") int threshold);
}