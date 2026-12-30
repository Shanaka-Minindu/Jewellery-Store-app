package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.AdminOrderDto;
import com.shanaka.Jewellery_store.dto.AdminOrderItemDto;
import com.shanaka.Jewellery_store.dto.MarkOrderDeliveredReqDto;
import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.repo.OrderRepo;
import com.shanaka.Jewellery_store.repo.OtherBillAddressRepo;
import com.shanaka.Jewellery_store.repo.ProductSizeVariantRepo;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AdminOrderService {

    private static final int DAYS_BEFORE_DELETE = 30;
    private static final String CUSTOMER_UPLOADS = "order-customizations/";

    private final OrderRepo orderRepo;
    private final ProductSizeVariantRepo productSizeVariantRepo;
    private final OtherBillAddressRepo otherBillAddressRepo;
    private final S3Service s3Service;

    @Transactional(readOnly = true)
    public List<AdminOrderDto> getNewOrders() {
        return orderRepo.findByOrderStatusOrderByCreatedAtDesc(OrderStatus.NEW)
                .stream()
                .map(this::toAdminOrderDto)
                .toList();
    }

    @Transactional
    public AdminOrderDto markOrderAsPacked(Long orderId) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found with id: " + orderId));

        order.setOrderStatus(OrderStatus.PACKED);
        Order saved = orderRepo.save(order);
        return toAdminOrderDto(saved);
    }

    @Transactional
    public void deleteCancelledOrder(Long orderId) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Order #" + orderId + " was not found."));

        LocalDateTime deletableAt = deletableAt(order);
        if (deletableAt == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only cancelled orders can be deleted.");
        }
        if (LocalDateTime.now().isBefore(deletableAt)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Order #" + orderId
                    + " can be deleted " + DAYS_BEFORE_DELETE + " days after it was cancelled.");
        }

        Set<String> uploads = new HashSet<>();
        for (OrderItem item : order.getOrderItems()) {
            uploads.addAll(item.getUploadedImageUrls());
            if (item.getUploadedImageUrl() != null) {
                uploads.add(item.getUploadedImageUrl());
            }
        }
        OtherBillAddress billAddress = order.getOtherBillAddress();

        orderRepo.delete(order);
        orderRepo.flush();

        if (billAddress != null && !orderRepo.existsByOtherBillAddressId(billAddress.getId())) {
            otherBillAddressRepo.delete(billAddress);
        }
        for (String url : uploads) {
            // These addresses came from the customer's browser, so only ever touch the customer uploads folder
            String key = s3Service.keyInBucket(url);
            if (key != null && key.startsWith(CUSTOMER_UPLOADS) && orderRepo.countItemsWithUploadedImage(url) == 0) {
                s3Service.deleteFileAfterCommit(url);
            }
        }
    }

    // Older cancelled orders have no cancellation time; cancelling was the last change made to them
    private static LocalDateTime cancelledAt(Order order) {
        if (order.getOrderStatus() != OrderStatus.CANCELLED) {
            return null;
        }
        return order.getCancelledAt() != null ? order.getCancelledAt() : order.getUpdatedAt();
    }

    private static LocalDateTime deletableAt(Order order) {
        LocalDateTime cancelledAt = cancelledAt(order);
        return cancelledAt == null ? null : cancelledAt.plusDays(DAYS_BEFORE_DELETE);
    }

    private AdminOrderDto toAdminOrderDto(Order order) {
        List<OrderItem> rawItems = order.getOrderItems() != null ? order.getOrderItems() : List.of();

        List<AdminOrderItemDto> itemDtos = rawItems.stream()
                .map(this::toAdminOrderItemDto)
                .toList();

        int totalQty = rawItems.stream()
                .mapToInt(item -> item.getQuantity() != null ? item.getQuantity() : 0)
                .sum();

        return AdminOrderDto.builder()
                .id(order.getId())
                .email(order.getEmail())
                .firstName(order.getFirstName())
                .lastName(order.getLastName())
                .address(order.getAddress())
                .addressLine2(order.getAddressLine2())
                .city(order.getCity())
                .postalCode(order.getPostalCode())
                .phone(order.getPhone())
                .deliveryFee(order.getDeliveryFee())
                .orderDeliveryCode(order.getOrderDeliveryCode())
                .deliveryService(order.getDeliveryService())
                .totalAmount(order.getTotalAmount())
                .totalQuantity(totalQty)
                .orderStatus(order.getOrderStatus())
                .paymentStatus(order.getPaymentStatus())
                .paymentId(order.getPaymentId())
                .paymentType(order.getPaymentType())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .cancelledAt(cancelledAt(order))
                .deletableAt(deletableAt(order))
                .items(itemDtos)
                .build();
    }

    private AdminOrderItemDto toAdminOrderItemDto(OrderItem item) {
        Product product = item.getProduct();
        String productImage = resolveProductImage(product, item.getVariantColor());
        String resolvedItemCode = (item.getItemCode() != null && !item.getItemCode().isBlank())
                ? item.getItemCode()
                : null;

        List<String> imageUrls = item.getUploadedImageUrls() != null
                ? item.getUploadedImageUrls().stream()
                .filter(url -> url != null && !url.isBlank())
                .toList()
                : List.of();

        String primaryUploadedImageUrl = (item.getUploadedImageUrl() != null && !item.getUploadedImageUrl().isBlank())
                ? item.getUploadedImageUrl()
                : (!imageUrls.isEmpty() ? imageUrls.get(0) : null);

        List<String> resolvedImageUrls = !imageUrls.isEmpty()
                ? imageUrls
                : (primaryUploadedImageUrl != null ? List.of(primaryUploadedImageUrl) : List.of());

        return AdminOrderItemDto.builder()
                .id(item.getId())
                .productId(product != null ? product.getId() : null)
                .productName(product != null ? product.getTitle() : "Product")
                .productImage(productImage)
                .itemCode(resolvedItemCode)
                .variantColor(item.getVariantColor())
                .variantSize(item.getVariantSize())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .packageOptionId(item.getPackageOptionId())
                .packageCategoryTitle(item.getPackageCategoryTitle())
                .packageName(item.getPackageName())
                .packageImage(item.getPackageImage())
                .packageExtraPrice(item.getPackageExtraPrice())
                .frontMessage(item.getFrontMessage())
                .backMessage(item.getBackMessage())
                .additionalNotes(item.getAdditionalNotes())
                .customMessageExtraPrice(item.getCustomMessageExtraPrice())
                .uploadedImageUrl(primaryUploadedImageUrl)
                .uploadedImageUrls(resolvedImageUrls)
                .build();
    }
    private String resolveProductImage(Product product, String variantColor) {
        if (product == null || product.getVariants() == null || product.getVariants().isEmpty()) {
            return null;
        }

        // Try matching color variant first
        if (variantColor != null && !variantColor.isBlank()) {
            for (ProductColorVariant cv : product.getVariants()) {
                if (cv.getColor() != null
                        && variantColor.equalsIgnoreCase(cv.getColor().getColorName())
                        && cv.getImages() != null
                        && !cv.getImages().isEmpty()) {
                    return cv.getImages().stream()
                            .filter(ProductImage::isPrimary)
                            .map(ProductImage::getImageUrl)
                            .findFirst()
                            .orElse(cv.getImages().get(0).getImageUrl());
                }
            }
        }

        // Fallback to first variant's primary or first image
        for (ProductColorVariant cv : product.getVariants()) {
            if (cv.getImages() != null && !cv.getImages().isEmpty()) {
                return cv.getImages().stream()
                        .filter(ProductImage::isPrimary)
                        .map(ProductImage::getImageUrl)
                        .findFirst()
                        .orElse(cv.getImages().get(0).getImageUrl());
            }
        }

        return null;
    }
    @Transactional(readOnly = true)
    public List<AdminOrderDto> getPackedOrders() {
        return orderRepo.findByOrderStatusOrderByCreatedAtDesc(OrderStatus.PACKED)
                .stream()
                .map(this::toAdminOrderDto)
                .toList();
    }

    @Transactional
    public AdminOrderDto markOrderAsNew(Long orderId) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found with id: " + orderId));

        order.setOrderStatus(OrderStatus.NEW);
        Order saved = orderRepo.save(order);
        return toAdminOrderDto(saved);
    }

    @Transactional
    public AdminOrderDto markOrderAsDelivered(Long orderId, MarkOrderDeliveredReqDto req) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found with id: " + orderId));

        String deliveryCode = req != null && req.getOrderDeliveryCode() != null
                ? req.getOrderDeliveryCode().trim()
                : "";
        String deliveryServiceName = req != null && req.getDeliveryService() != null
                ? req.getDeliveryService().trim()
                : "";

        if (deliveryCode.isEmpty() || deliveryServiceName.isEmpty()) {
            throw new IllegalArgumentException("Both orderDeliveryCode and deliveryService are required");
        }

        order.setOrderDeliveryCode(deliveryCode);
        order.setDeliveryService(deliveryServiceName);
        order.setOrderStatus(OrderStatus.DELIVERED);

        Order saved = orderRepo.save(order);
        return toAdminOrderDto(saved);
    }

    @Transactional(readOnly = true)
    public List<AdminOrderDto> getDeliveredOrders(java.time.LocalDate date) {
        if (date != null) {
            LocalDateTime startOfDay = date.atStartOfDay();
            LocalDateTime endOfDay = date.plusDays(1).atStartOfDay().minusNanos(1);
            return orderRepo
                    .findByOrderStatusAndCreatedAtBetweenOrderByCreatedAtDesc(
                            OrderStatus.DELIVERED,
                            startOfDay,
                            endOfDay
                    )
                    .stream()
                    .map(this::toAdminOrderDto)
                    .toList();
        }

        return orderRepo.findByOrderStatusOrderByCreatedAtDesc(OrderStatus.DELIVERED)
                .stream()
                .map(this::toAdminOrderDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminOrderDto> getPendingOrders(java.time.LocalDate date) {
        if (date != null) {
            LocalDateTime startOfDay = date.atStartOfDay();
            LocalDateTime endOfDay = date.plusDays(1).atStartOfDay().minusNanos(1);
            return orderRepo
                    .findByOrderStatusAndCreatedAtBetweenOrderByCreatedAtDesc(
                            OrderStatus.PENDING,
                            startOfDay,
                            endOfDay
                    )
                    .stream()
                    .map(this::toAdminOrderDto)
                    .toList();
        }

        return orderRepo.findByOrderStatusOrderByCreatedAtDesc(OrderStatus.PENDING)
                .stream()
                .map(this::toAdminOrderDto)
                .toList();
    }

    @Transactional
    public AdminOrderDto releaseBackItemsToStore(Long orderId) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found with id: " + orderId));

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new IllegalStateException("Order #" + orderId + " items have already been released and cancelled.");
        }

        List<OrderItem> items = order.getOrderItems() != null ? order.getOrderItems() : List.of();
        for (OrderItem orderItem : items) {
            int qtyToRestore = orderItem.getQuantity() != null ? orderItem.getQuantity() : 0;
            if (qtyToRestore <= 0) {
                continue;
            }

            ProductSizeVariant sizeVariant = resolveSizeVariantForOrderItem(orderItem);
            if (sizeVariant != null) {
                int currentQty = sizeVariant.getQuantity() != null ? sizeVariant.getQuantity() : 0;
                sizeVariant.setQuantity(currentQty + qtyToRestore);
                productSizeVariantRepo.save(sizeVariant);
            }
        }

        order.setOrderStatus(OrderStatus.CANCELLED);
        order.setCancelledAt(LocalDateTime.now());
        Order savedOrder = orderRepo.save(order);
        return toAdminOrderDto(savedOrder);
    }

    private ProductSizeVariant resolveSizeVariantForOrderItem(OrderItem orderItem) {
        if (orderItem.getItemCode() != null && !orderItem.getItemCode().isBlank()) {
            String normalizedCode = orderItem.getItemCode().trim();
            return productSizeVariantRepo.findByItemCodeIgnoreCase(normalizedCode)
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Product size variant not found for itemCode: " + normalizedCode
                    ));
        }

        Product product = orderItem.getProduct();
        if (product != null && product.getVariants() != null) {
            for (ProductColorVariant cv : product.getVariants()) {
                boolean colorMatches = orderItem.getVariantColor() == null
                        || orderItem.getVariantColor().isBlank()
                        || (cv.getColor() != null
                        && orderItem.getVariantColor().equalsIgnoreCase(cv.getColor().getColorName()));

                if (colorMatches && cv.getSizeVariants() != null) {
                    for (ProductSizeVariant sv : cv.getSizeVariants()) {
                        boolean sizeMatches = (orderItem.getVariantSize() == null && sv.getSize() == null)
                                || (orderItem.getVariantSize() != null
                                && orderItem.getVariantSize().equalsIgnoreCase(sv.getSize()));
                        if (sizeMatches) {
                            return sv;
                        }
                    }
                }
            }
        }

        return null;
    }

    @Transactional(readOnly = true)
    public List<AdminOrderDto> getCancelledOrders(java.time.LocalDate date) {
        if (date != null) {
            LocalDateTime startOfDay = date.atStartOfDay();
            LocalDateTime endOfDay = date.plusDays(1).atStartOfDay().minusNanos(1);
            return orderRepo
                    .findByOrderStatusAndCreatedAtBetweenOrderByCreatedAtDesc(
                            OrderStatus.CANCELLED,
                            startOfDay,
                            endOfDay
                    )
                    .stream()
                    .map(this::toAdminOrderDto)
                    .toList();
        }

        return orderRepo.findByOrderStatusOrderByCreatedAtDesc(OrderStatus.CANCELLED)
                .stream()
                .map(this::toAdminOrderDto)
                .toList();
    }

}