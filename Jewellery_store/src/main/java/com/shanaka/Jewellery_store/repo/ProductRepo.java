package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepo extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    @Query(
            value = "SELECT * FROM products WHERE product_under_for = :forUnder AND is_hidden = false " +
                    "AND (:excludeProductId IS NULL OR id <> :excludeProductId) " +
                    "ORDER BY RAND() LIMIT 10",
            nativeQuery = true
    )
    List<Product> findRandom10ByGender(
            @Param("forUnder") String forUnder,
            @Param("excludeProductId") Long excludeProductId
    );

    @Query(
            value = "SELECT * FROM products WHERE product_under_for = :forUnder AND category_id = :categoryId AND is_hidden = false " +
                    "AND (:excludeProductId IS NULL OR id <> :excludeProductId) " +
                    "ORDER BY RAND() LIMIT 10",
            nativeQuery = true
    )
    List<Product> findRandom10ByGenderAndCategoryId(
            @Param("forUnder") String forUnder,
            @Param("categoryId") Long categoryId,
            @Param("excludeProductId") Long excludeProductId
    );

    @Query(
            "SELECT p FROM Product p " +
                    "WHERE p.isHidden = false " +
                    "AND LOWER(p.title) LIKE LOWER(CONCAT('%', :title, '%')) " +
                    "ORDER BY p.id DESC"
    )
    List<Product> searchProductsByTitleOnly(@Param("title") String title);
}