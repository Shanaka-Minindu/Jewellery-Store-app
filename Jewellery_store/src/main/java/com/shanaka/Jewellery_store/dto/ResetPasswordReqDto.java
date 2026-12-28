package com.shanaka.Jewellery_store.dto;

import lombok.Data;

@Data
public class ResetPasswordReqDto {
    private String token;
    private String newPassword;
}
