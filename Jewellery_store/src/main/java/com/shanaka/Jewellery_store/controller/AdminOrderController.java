package com.shanaka.Jewellery_store.controller;

import org.springframework.web.server.ResponseStatusException;
import com.shanaka.Jewellery_store.dto.AdminOrderDto;
import com.shanaka.Jewellery_store.dto.MarkOrderDeliveredReqDto;
import com.shanaka.Jewellery_store.service.AdminOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final AdminOrderService adminOrderService;

    @GetMapping("/new")
    public ResponseEntity<List<AdminOrderDto>> getNewOrders() {
        return ResponseEntity.ok(adminOrderService.getNewOrders());
    }

    @PatchMapping("/{orderId}/pack")
    public ResponseEntity<AdminOrderDto> markOrderAsPacked(@PathVariable Long orderId) {
        return ResponseEntity.ok(adminOrderService.markOrderAsPacked(orderId));
    }
    @GetMapping("/packed")
    public ResponseEntity<List<AdminOrderDto>> getPackedOrders() {
        return ResponseEntity.ok(adminOrderService.getPackedOrders());
    }

    @PatchMapping("/{orderId}/new")
    public ResponseEntity<AdminOrderDto> markOrderAsNew(@PathVariable Long orderId) {
        return ResponseEntity.ok(adminOrderService.markOrderAsNew(orderId));
    }

    @PatchMapping("/{orderId}/deliver")
    public ResponseEntity<AdminOrderDto> markOrderAsDelivered(
            @PathVariable Long orderId,
            @RequestBody MarkOrderDeliveredReqDto request
    ) {
        return ResponseEntity.ok(adminOrderService.markOrderAsDelivered(orderId, request));
    }

    @GetMapping("/delivered")
    public ResponseEntity<List<AdminOrderDto>> getDeliveredOrders(
            @RequestParam(required = false)
            @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE)
            java.time.LocalDate date
    ) {
        return ResponseEntity.ok(adminOrderService.getDeliveredOrders(date));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<AdminOrderDto>> getPendingOrders(
            @RequestParam(required = false)
            @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE)
            java.time.LocalDate date
    ) {
        return ResponseEntity.ok(adminOrderService.getPendingOrders(date));
    }

    @PatchMapping("/{orderId}/release-items")
    public ResponseEntity<AdminOrderDto> releaseBackItemsToStore(@PathVariable Long orderId) {
        return ResponseEntity.ok(adminOrderService.releaseBackItemsToStore(orderId));
    }

    @GetMapping("/cancelled")
    public ResponseEntity<List<AdminOrderDto>> getCancelledOrders(
            @RequestParam(required = false)
            @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE)
            java.time.LocalDate date
    ) {
        return ResponseEntity.ok(adminOrderService.getCancelledOrders(date));
    }

    @DeleteMapping("/{orderId}")
    public ResponseEntity<Void> deleteCancelledOrder(@PathVariable Long orderId) {
        adminOrderService.deleteCancelledOrder(orderId);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleRefusal(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", String.valueOf(e.getReason())));
    }
}
