package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.AdminDashboardSummaryDto;
import com.shanaka.Jewellery_store.dto.StockAlarmItemDto;
import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.repo.OrderRepo;
import com.shanaka.Jewellery_store.repo.ProductSizeVariantRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private static final int STOCK_ALARM_THRESHOLD = 3;

    private final OrderRepo orderRepo;
    private final ProductSizeVariantRepo productSizeVariantRepo;

    @Transactional(readOnly = true)
    public AdminDashboardSummaryDto getDashboardSummary() {
        long newCount = orderRepo.countByOrderStatus(OrderStatus.NEW);
        long packedCount = orderRepo.countByOrderStatus(OrderStatus.PACKED);
        long alarmCount = productSizeVariantRepo.countLowOrOutOfStockVariants(STOCK_ALARM_THRESHOLD);

        return AdminDashboardSummaryDto.builder()
                .newOrdersCount(newCount)
                .packedOrdersCount(packedCount)
                .stockAlarmCount(alarmCount)
                .build();
    }

    @Transactional(readOnly = true)
    public Page<StockAlarmItemDto> getStockAlarms(int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(50, Math.max(1, size));
        Pageable pageable = PageRequest.of(safePage, safeSize);

        return productSizeVariantRepo
                .findLowOrOutOfStockVariants(STOCK_ALARM_THRESHOLD, pageable)
                .map(this::toStockAlarmItemDto);
    }

    private StockAlarmItemDto toStockAlarmItemDto(ProductSizeVariant sv) {
        ProductColorVariant cv = sv.getColorVariant();
        Product product = cv != null ? cv.getProduct() : null;
        ProductColor color = cv != null ? cv.getColor() : null;

        String imageUrl = null;
        if (cv != null && cv.getImages() != null && !cv.getImages().isEmpty()) {
            imageUrl = cv.getImages().stream()
                    .filter(ProductImage::isPrimary)
                    .map(ProductImage::getImageUrl)
                    .findFirst()
                    .orElse(cv.getImages().get(0).getImageUrl());
        } else if (product != null && product.getVariants() != null) {
            for (ProductColorVariant otherCv : product.getVariants()) {
                if (otherCv.getImages() != null && !otherCv.getImages().isEmpty()) {
                    imageUrl = otherCv.getImages().stream()
                            .filter(ProductImage::isPrimary)
                            .map(ProductImage::getImageUrl)
                            .findFirst()
                            .orElse(otherCv.getImages().get(0).getImageUrl());
                    break;
                }
            }
        }

        BigDecimal sellingPrice = sv.getSellingPrice() != null ? sv.getSellingPrice() : BigDecimal.ZERO;
        BigDecimal effectivePrice = sellingPrice;

        if (sv.getSalePrice() != null && sv.getSalePrice().compareTo(BigDecimal.ZERO) > 0) {
            effectivePrice = sv.getSalePrice();
        } else if (sv.getDiscount() != null && sv.getDiscount().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal multiplier = BigDecimal.ONE.subtract(
                    sv.getDiscount().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP)
            );
            effectivePrice = sellingPrice.multiply(multiplier).setScale(2, RoundingMode.HALF_UP);
        }

        int qty = sv.getQuantity() != null ? sv.getQuantity() : 0;

        return StockAlarmItemDto.builder()
                .sizeVariantId(sv.getId())
                .colorVariantId(cv != null ? cv.getId() : null)
                .productId(product != null ? product.getId() : null)
                .productTitle(product != null ? product.getTitle() : "Product")
                .productImage(imageUrl)
                .colorName(color != null ? color.getColorName() : "Standard")
                .colorCode(color != null ? color.getColorCode() : "#000000")
                .size(sv.getSize())
                .itemCode(sv.getItemCode())
                .availableQuantity(qty)
                .sellingPrice(sellingPrice)
                .effectivePrice(effectivePrice)
                .outOfStock(qty <= 0)
                .build();
    }
}