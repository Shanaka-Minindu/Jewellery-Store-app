package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.*;
import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.repo.DeliveryInfoRepo;
import com.shanaka.Jewellery_store.repo.OrderRepo;
import com.shanaka.Jewellery_store.repo.UserRepo;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserRepo userRepo;
    private final DeliveryInfoRepo deliveryInfoRepo;
    private final OrderRepo orderRepo;

    @Transactional(readOnly = true)
    public UserProfileDto getProfile(Long userId) {
        User user = findUser(userId);
        return toProfileDto(user);
    }

    @Transactional
    public UserProfileDto updateProfile(Long userId, UpdateUserProfileReqDto dto) {
        User user = findUser(userId);
        String normalizedPhone = dto.getPhone().trim();

        Optional<User> existingWithPhone = userRepo.findByPhone(normalizedPhone);
        if (existingWithPhone.isPresent() && !existingWithPhone.get().getId().equals(user.getId())) {
            throw new IllegalStateException("This phone number is already used by another account.");
        }

        user.setFirstName(dto.getFirstName().trim());
        user.setLastName(dto.getLastName() != null ? dto.getLastName().trim() : null);
        user.setPhone(normalizedPhone);

        return toProfileDto(userRepo.save(user));
    }

    @Transactional(readOnly = true)
    public DeliveryInfoDto getDeliveryInfo(Long userId) {
        findUser(userId);
        return deliveryInfoRepo.findFirstByUserIdOrderByIdDesc(userId)
                .map(this::toDeliveryDto)
                .orElse(null);
    }

    @Transactional
    public DeliveryInfoDto saveOrUpdateDeliveryInfo(Long userId, DeliveryInfoReqDto dto) {
        User user = findUser(userId);

        DeliveryInfo info = deliveryInfoRepo.findFirstByUserIdOrderByIdDesc(userId)
                .orElseGet(() -> {
                    DeliveryInfo created = new DeliveryInfo();
                    created.setUser(user);
                    return created;
                });

        info.setFirstName(dto.getFirstName().trim());
        info.setLastName(dto.getLastName().trim());
        info.setAddress(dto.getAddress().trim());
        info.setAddressLine2(dto.getAddressLine2() != null && !dto.getAddressLine2().isBlank()
                ? dto.getAddressLine2().trim()
                : null);
        info.setCity(dto.getCity().trim());
        info.setPostalCode(dto.getPostalCode() != null && !dto.getPostalCode().isBlank()
                ? dto.getPostalCode().trim()
                : null);
        info.setPhone(dto.getPhone().trim());

        return toDeliveryDto(deliveryInfoRepo.save(info));
    }

    @Transactional(readOnly = true)
    public List<UserOrderHistoryDto> getOrderHistory(Long userId) {
        findUser(userId);
        List<Order> orders = orderRepo.findByUserIdOrderByCreatedAtDesc(userId);

        return orders.stream()
                .map(order -> UserOrderHistoryDto.builder()
                        .orderId(order.getId())
                        .orderStatus(order.getOrderStatus())
                        .paymentStatus(order.getPaymentStatus())
                        .deliveryFee(order.getDeliveryFee())
                        .totalAmount(order.getTotalAmount())
                        .createdAt(order.getCreatedAt())
                        .items(order.getOrderItems().stream()
                                .map(this::toOrderItemDto)
                                .toList())
                        .build())
                .toList();
    }

    private User findUser(Long userId) {
        return userRepo.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
    }

    private UserProfileDto toProfileDto(User user) {
        return UserProfileDto.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .build();
    }

    private DeliveryInfoDto toDeliveryDto(DeliveryInfo info) {
        return DeliveryInfoDto.builder()
                .id(info.getId())
                .firstName(info.getFirstName())
                .lastName(info.getLastName())
                .address(info.getAddress())
                .addressLine2(info.getAddressLine2())
                .city(info.getCity())
                .postalCode(info.getPostalCode())
                .phone(info.getPhone())
                .build();
    }

    private UserOrderItemDto toOrderItemDto(OrderItem item) {
        Product product = item.getProduct();
        BigDecimal pkgExtra = item.getPackageExtraPrice() != null ? item.getPackageExtraPrice() : BigDecimal.ZERO;
        BigDecimal customExtra = item.getCustomMessageExtraPrice() != null ? item.getCustomMessageExtraPrice() : BigDecimal.ZERO;
        BigDecimal unitPrice = item.getUnitPrice() != null ? item.getUnitPrice() : BigDecimal.ZERO;

        // Derive discounted product base price before package & customization addons
        BigDecimal discountedBase = unitPrice.subtract(pkgExtra).subtract(customExtra);
        if (discountedBase.compareTo(BigDecimal.ZERO) < 0) {
            discountedBase = unitPrice;
        }

        BigDecimal sellingPrice = discountedBase;
        int discountPercent = 0;

        if (product != null) {
            try {
                var sellingMethod = product.getClass().getMethod("getSellingPrice");
                Object sp = sellingMethod.invoke(product);
                if (sp instanceof BigDecimal bdSp) {
                    sellingPrice = bdSp;
                }
            } catch (Exception ignored) {
            }
            try {
                var discMethod = product.getClass().getMethod("getDiscountPercent");
                Object dp = discMethod.invoke(product);
                if (dp instanceof Integer iDp) {
                    discountPercent = iDp;
                }
            } catch (Exception ignored) {
            }
        }

        return UserOrderItemDto.builder()
                .id(item.getId())
                .productId(product != null ? product.getId() : null)
                .title(product != null ? resolveTitle(product) : "Jewellery Item")
                .imageUrl(product != null ? resolveImage(product) : null)
                .variantColor(item.getVariantColor())
                .variantSize(item.getVariantSize())
                .quantity(item.getQuantity())
                .unitPrice(unitPrice)
                .sellingPrice(sellingPrice)
                .discountedBasePrice(discountedBase)
                .discountPercent(discountPercent)
                .packageOptionId(item.getPackageOptionId())
                .packageCategoryTitle(item.getPackageCategoryTitle())
                .packageName(item.getPackageName())
                .packageImage(item.getPackageImage())
                .packageExtraPrice(pkgExtra)
                .frontMessage(item.getFrontMessage())
                .backMessage(item.getBackMessage())
                .additionalNotes(item.getAdditionalNotes())
                .customMessageExtraPrice(customExtra)
                .uploadedImageUrl(item.getUploadedImageUrl())
                .build();
    }

    private String resolveTitle(Product product) {
        try {
            Object val = product.getClass().getMethod("getTitle").invoke(product);
            if (val != null) return val.toString();
        } catch (Exception ignored) {
        }
        return "Product #" + product.getId();
    }

    private String resolveImage(Product product) {
        try {
            Object val = product.getClass().getMethod("getImages").invoke(product);
            if (val instanceof List<?> list && !list.isEmpty()) {
                Object first = list.get(0);
                if (first instanceof String s) return s;
                if (first != null) {
                    Object url = first.getClass().getMethod("getImageUrl").invoke(first);
                    if (url != null) return url.toString();
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }
}