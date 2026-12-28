package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.PaymentType;

import java.math.BigDecimal;

public record NewOrderEvent(Long orderId, BigDecimal totalAmount, PaymentType paymentType) {
}
