package com.shanaka.Jewellery_store.dto;

import com.shanaka.Jewellery_store.model.OrderStatus;
import com.shanaka.Jewellery_store.model.PaymentStatus;
import com.shanaka.Jewellery_store.model.PaymentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminOrderDto {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String address;
    private String addressLine2;
    private String city;
    private String postalCode;
    private String phone;
    private BigDecimal deliveryFee;
    private String orderDeliveryCode;
    private String deliveryService;
    private BigDecimal totalAmount;
    private int totalQuantity;
    private OrderStatus orderStatus;
    private PaymentStatus paymentStatus;
    private String paymentId;
    private PaymentType paymentType;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime cancelledAt;
    // When a cancelled order may be deleted; null for every other status
    private LocalDateTime deletableAt;
    private List<AdminOrderItemDto> items;
}