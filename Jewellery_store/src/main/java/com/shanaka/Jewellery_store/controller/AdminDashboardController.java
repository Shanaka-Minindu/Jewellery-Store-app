package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.AdminDashboardSummaryDto;
import com.shanaka.Jewellery_store.dto.StockAlarmItemDto;
import com.shanaka.Jewellery_store.service.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    @GetMapping("/summary")
    public ResponseEntity<AdminDashboardSummaryDto> getSummary() {
        return ResponseEntity.ok(adminDashboardService.getDashboardSummary());
    }

    @GetMapping("/stock-alarms")
    public ResponseEntity<Page<StockAlarmItemDto>> getStockAlarms(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int size
    ) {
        return ResponseEntity.ok(adminDashboardService.getStockAlarms(page, size));
    }
}