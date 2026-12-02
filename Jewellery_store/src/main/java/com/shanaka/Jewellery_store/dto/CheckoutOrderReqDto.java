package com.shanaka.Jewellery_store.dto;

import com.shanaka.Jewellery_store.model.OrderStatus;
import com.shanaka.Jewellery_store.model.PaymentStatus;
import com.shanaka.Jewellery_store.model.PaymentType;
import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CheckoutOrderReqDto {
    private String email;
    private String firstName;
    private String lastName;
    private String address;
    private String addressLine2;
    private String city;
    private String postalCode;
    private String phone;

    private boolean saveForNextTime;
    private PaymentType paymentType;
    private OrderStatus orderStatus;
    private PaymentStatus paymentStatus;
    private String discountCode;

    private boolean useDifferentBillingAddress;
    private BillingAddressReqDto billingAddress;

    private List<CheckoutOrderItemReqDto> items;
}