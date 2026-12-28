package com.shanaka.Jewellery_store.controller;

import jakarta.persistence.EntityNotFoundException;
import java.util.Map;
import com.shanaka.Jewellery_store.dto.*;
import com.shanaka.Jewellery_store.service.CheckoutService;
import com.shanaka.Jewellery_store.service.S3Service;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/checkout")
@RequiredArgsConstructor
public class CheckoutController {

    private final CheckoutService checkoutService;

    @Autowired
    private S3Service s3Service;

    @PostMapping("/revalidate")
    public ResponseEntity<List<RevalidatedCartItemDto>> revalidateCart(
            @RequestBody RevalidateCartRequestDto request
    ) {
        return ResponseEntity.ok(checkoutService.revalidateCartItems(request.getVariantIds()));
    }

    @PostMapping("/orders")
    public ResponseEntity<CheckoutOrderResDto> createOrder(
            @RequestBody CheckoutOrderReqDto request
    ) {
        CheckoutOrderResDto response = checkoutService.placeOrder(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/delivery-info")
    public ResponseEntity<DeliveryInfoDto> getDeliveryInfo() {
        DeliveryInfoDto info = checkoutService.getSavedDeliveryInfo();
        if (info == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(info);
    }

    @GetMapping("/presigned-url")
    public ResponseEntity<PresignedUrlResDto> getCustomizationPresignedUrl(
            @RequestParam String fileName,
            @RequestParam String fileType) {

        String uploadUrl = s3Service.generateOrderCustomizationUploadUrl(fileName, fileType);

        PresignedUrlResDto response = PresignedUrlResDto.builder()
                .uploadUrl(uploadUrl)
                .build();

        return ResponseEntity.ok(response);
    }

    // Reasons an order can't be placed, worded for the customer
    @ExceptionHandler({IllegalArgumentException.class, IllegalStateException.class, EntityNotFoundException.class})
    public ResponseEntity<Map<String, String>> handleRejectedCheckout(RuntimeException e) {
        return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
    }
}
