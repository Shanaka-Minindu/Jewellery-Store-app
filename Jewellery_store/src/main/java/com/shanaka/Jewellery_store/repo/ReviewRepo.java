package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepo extends JpaRepository<Review, Long> {
    List<Review> findAllByProductId(Long productId);
    boolean existsByUserIdAndProductId(Long userId, Long productId);
    boolean existsByPhoneAndProductId(String phone, Long productId);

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


}