package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    Page<Review> findByProductIdOrderByCreatedAtDesc(Long productId, Pageable pageable);

    boolean existsByUserIdAndProductId(Long userId, Long productId);

    boolean existsByPhoneAndProductId(String phone, Long productId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.product.id = :productId")
    Double getAverageRatingByProductId(@Param("productId") Long productId);

    @Query(
            value = "SELECT r FROM Review r " +
                    "JOIN FETCH r.product p " +
                    "WHERE (:productId IS NULL OR p.id = :productId) " +
                    "AND (:rating IS NULL OR r.rating = :rating) " +
                    "ORDER BY r.createdAt DESC, r.id DESC",
            countQuery = "SELECT COUNT(r) FROM Review r " +
                    "JOIN r.product p " +
                    "WHERE (:productId IS NULL OR p.id = :productId) " +
                    "AND (:rating IS NULL OR r.rating = :rating)"
    )
    Page<Review> findAdminFilteredReviews(
            @Param("productId") Long productId,
            @Param("rating") Integer rating,
            Pageable pageable
    );

    @Query(
            value = "SELECT r.* FROM reviews r " +
                    "INNER JOIN products p ON r.product_id = p.id " +
                    "WHERE r.rating >= 4 AND p.is_hidden = false " +
                    "ORDER BY RAND() LIMIT 10",
            nativeQuery = true
    )
    List<Review> findRandomTopReviews();

    @Query("SELECT AVG(r.rating) FROM Review r JOIN r.product p WHERE p.isHidden = false")
    Double getOverallAverageRating();

    @Query("SELECT COUNT(r) FROM Review r JOIN r.product p WHERE p.isHidden = false")
    long countVisibleReviews();
}