package com.shanaka.Jewellery_store.dto;

import com.shanaka.Jewellery_store.model.OrderStatus;
import com.shanaka.Jewellery_store.model.PaymentStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserOrderHistoryDto {
    private Long orderId;
    private OrderStatus orderStatus;
    private PaymentStatus paymentStatus;
    private String discountCode;
    private BigDecimal originalSubtotal;
    private BigDecimal discountAmount;
    private BigDecimal deliveryFee;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
    private List<UserOrderItemDto> items;
}