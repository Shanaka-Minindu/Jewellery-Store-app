package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.Order;
import com.shanaka.Jewellery_store.model.OrderStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepo extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = {"orderItems", "orderItems.product", "otherBillAddress"})
    List<Order> findByOrderStatusOrderByCreatedAtDesc(OrderStatus orderStatus);

    @EntityGraph(attributePaths = {"orderItems", "orderItems.product", "otherBillAddress"})
    List<Order> findByOrderStatusAndCreatedAtBetweenOrderByCreatedAtDesc(
            OrderStatus orderStatus,
            LocalDateTime start,
            LocalDateTime end
    );

    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Order> findByPhoneOrderByCreatedAtDesc(String phone);
    long countByOrderStatus(OrderStatus orderStatus);

    @Query("select coalesce(sum(item.quantity), 0) from OrderItem item where item.order.id = :orderId")
    long countUnits(@Param("orderId") Long orderId);

    boolean existsByOtherBillAddressId(Long otherBillAddressId);

    @Query("select count(item) from OrderItem item where item.uploadedImageUrl = :url or :url member of item.uploadedImageUrls")
    long countItemsWithUploadedImage(@Param("url") String url);


}