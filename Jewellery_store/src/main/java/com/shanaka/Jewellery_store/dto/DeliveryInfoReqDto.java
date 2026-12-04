package com.shanaka.Jewellery_store.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryInfoReqDto {

    @NotBlank(message = "First name is required")
    @Size(max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 100)
    private String lastName;

    @NotBlank(message = "Address is required")
    private String address;

    private String addressLine2;

    @NotBlank(message = "City is required")
    @Size(max = 100)
    private String city;

    @Size(max = 20)
    private String postalCode;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^07\\d{8}$", message = "Phone number must start with 07 and contain 10 digits")
    private String phone;
}