package com.shanaka.Jewellery_store.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponseDto {
    private String token;
    private String refreshToken;
    private String email;
    private Role role;
    private String message;
    private String phone;
}
