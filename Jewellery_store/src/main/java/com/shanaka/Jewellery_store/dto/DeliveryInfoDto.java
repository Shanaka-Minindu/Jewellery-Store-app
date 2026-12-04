package com.shanaka.Jewellery_store.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryInfoDto {
    private Long id;
    private String firstName;
    private String lastName;
    private String address;
    private String addressLine2;
    private String city;
    private String postalCode;
    private String phone;
}