package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.*;
import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.repo.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;


@Service
@RequiredArgsConstructor
public class CheckoutService {

    private static final BigDecimal FREE_SHIPPING_THRESHOLD = BigDecimal.valueOf(2899);
    private static final BigDecimal STANDARD_SHIPPING_FEE = BigDecimal.valueOf(299);

    private final ProductSizeVariantRepo productSizeVariantRepo;
    private final UserRepo userRepo;
    private final DeliveryInfoRepo deliveryInfoRepo;
    private final OtherBillAddressRepo otherBillAddressRepo;
    private final DiscountRepo discountRepo;
    private final OrderRepo orderRepo;

    @Transactional(readOnly = true)
    public DeliveryInfoDto getSavedDeliveryInfo() {
        User currentUser = getAuthenticatedUserOrNull();
        if (currentUser == null) {
            return null;
        }

        return deliveryInfoRepo.findFirstByUserIdOrderByIdDesc(currentUser.getId())
                .map(info -> DeliveryInfoDto.builder()
                        .firstName(info.getFirstName())
                        .lastName(info.getLastName())
                        .address(info.getAddress())
                        .addressLine2(info.getAddressLine2())
                        .city(info.getCity())
                        .postalCode(info.getPostalCode())
                        .phone(info.getPhone())
                        .build())
                .orElseGet(() -> DeliveryInfoDto.builder()
                        .firstName(currentUser.getFirstName())
                        .lastName(currentUser.getLastName())
                        .phone(currentUser.getPhone())
                        .build());
    }

    @Transactional
    public void saveOrUpdateDeliveryInfo(User user, CheckoutOrderReqDto req) {
        DeliveryInfo deliveryInfo = deliveryInfoRepo.findFirstByUserIdOrderByIdDesc(user.getId())
                .orElseGet(() -> DeliveryInfo.builder().user(user).build());

        deliveryInfo.setFirstName(req.getFirstName().trim());
        deliveryInfo.setLastName(req.getLastName().trim());
        deliveryInfo.setAddress(req.getAddress().trim());
        deliveryInfo.setAddressLine2(blankToNull(req.getAddressLine2()));
        deliveryInfo.setCity(req.getCity().trim());
        deliveryInfo.setPostalCode(blankToNull(req.getPostalCode()));
        deliveryInfo.setPhone(req.getPhone().trim());

        deliveryInfoRepo.save(deliveryInfo);
    }

    @Transactional(readOnly = true)
    public List<RevalidatedCartItemDto> revalidateCartItems(List<Long> sizeVariantIds) {
        if (sizeVariantIds == null || sizeVariantIds.isEmpty()) {
            return List.of();
        }

        List<ProductSizeVariant> sizeVariants = productSizeVariantRepo.findAllById(sizeVariantIds);
        Map<Long, ProductSizeVariant> sizeVariantMap = sizeVariants.stream()
                .collect(Collectors.toMap(ProductSizeVariant::getId, Function.identity()));

        List<RevalidatedCartItemDto> result = new ArrayList<>();
        for (Long sizeVariantId : sizeVariantIds) {
            ProductSizeVariant sizeVariant = sizeVariantMap.get(sizeVariantId);
            if (sizeVariant == null) {
                continue;
            }

            ProductColorVariant colorVariant = sizeVariant.getColorVariant();
            Product product = colorVariant != null ? colorVariant.getProduct() : null;
            if (product == null) {
                continue;
            }

            List<ProductImage> colorImages = (colorVariant.getImages() != null)
                    ? colorVariant.getImages()
                    : List.of();

            String primaryImgUrl = colorImages.stream()
                    .filter(ProductImage::isPrimary)
                    .map(ProductImage::getImageUrl)
                    .findFirst()
                    .orElseGet(() -> colorImages.isEmpty()
                            ? null
                            : colorImages.get(0).getImageUrl());

            int stock = sizeVariant.getQuantity() != null ? sizeVariant.getQuantity() : 0;
            ProductColor color = colorVariant.getColor();

            result.add(RevalidatedCartItemDto.builder()
                    .variantId(sizeVariant.getId())
                    .productId(product.getId())
                    .productTitle(product.getTitle())
                    .colorName(color != null ? color.getColorName() : null)
                    .colorCode(color != null ? color.getColorCode() : null)
                    .size(sizeVariant.getSize())
                    .itemCode(sizeVariant.getItemCode())
                    .imageUrl(primaryImgUrl)
                    .sellingPrice(sizeVariant.getSellingPrice())
                    .salePrice(sizeVariant.getSalePrice())
                    .discount(sizeVariant.getDiscount())
                    .effectivePrice(sizeVariant.getEffectivePrice())
                    .customMessagePrice(zeroIfNull(product.getCustomMessagePrice()))
                    .packagePrices(packageOptions(product).collect(Collectors.toMap(
                            PackageOption::getId, option -> zeroIfNull(option.getPrice()), (first, same) -> first)))
                    .availableQuantity(stock)
                    .available(stock > 0)
                    .hidePrice(product.isHidePrice())
                    .build());
        }

        return result;
    }

    @Transactional
    public CheckoutOrderResDto placeOrder(CheckoutOrderReqDto req) {
        if (req.getItems() == null || req.getItems().isEmpty()) {
            throw new IllegalArgumentException("Cart items cannot be empty");
        }

        User currentUser = getAuthenticatedUserOrNull();

        if (req.isSaveForNextTime()) {
            if (currentUser == null) {
                throw new IllegalStateException("Please sign in to save delivery information for next time");
            }
            saveOrUpdateDeliveryInfo(currentUser, req);
        }

        OtherBillAddress savedBillingAddress = null;
        if (req.isUseDifferentBillingAddress() && req.getBillingAddress() != null) {
            BillingAddressReqDto b = req.getBillingAddress();
            savedBillingAddress = otherBillAddressRepo.save(OtherBillAddress.builder()
                    .firstName(b.getFirstName().trim())
                    .lastName(b.getLastName().trim())
                    .address(b.getAddress().trim())
                    .addressLine2(blankToNull(b.getAddressLine2()))
                    .city(b.getCity().trim())
                    .postalCode(blankToNull(b.getPostalCode()))
                    .phone(b.getPhone().trim())
                    .build());
        }

        String resolvedOrderEmail = blankToNull(req.getEmail());
        if (resolvedOrderEmail == null && currentUser != null) {
            resolvedOrderEmail = currentUser.getEmail();
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        int totalItemQuantity = 0;

        Order order = Order.builder()
                .user(currentUser)
                .email(resolvedOrderEmail)
                .firstName(req.getFirstName().trim())
                .lastName(req.getLastName().trim())
                .address(req.getAddress().trim())
                .addressLine2(blankToNull(req.getAddressLine2()))
                .city(req.getCity().trim())
                .postalCode(blankToNull(req.getPostalCode()))
                .phone(req.getPhone().trim())
                .orderStatus(OrderStatus.PENDING)
                .paymentStatus(PaymentStatus.PENDING)
                .paymentType(req.getPaymentType() != null ? req.getPaymentType() : PaymentType.ONLINE_GATEWAY)
                .otherBillAddress(savedBillingAddress)
                .build();

        for (CheckoutOrderItemReqDto itemReq : req.getItems()) {
            ProductSizeVariant sizeVariant = productSizeVariantRepo.findById(itemReq.getVariantId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Product size variant not found: " + itemReq.getVariantId()
                    ));

            ProductColorVariant colorVariant = sizeVariant.getColorVariant();
            Product product = colorVariant != null ? colorVariant.getProduct() : null;
            if (product == null) {
                throw new EntityNotFoundException("Parent product not found for variant: " + itemReq.getVariantId());
            }

            List<String> resolvedImageUrls = resolveUploadedImageUrls(itemReq);
            if (product.isAllowImageUpload() && !resolvedImageUrls.isEmpty()) {
                int expectedCount = product.getAllowedCustomImageCount() > 0
                        ? product.getAllowedCustomImageCount()
                        : 1;
                if (resolvedImageUrls.size() != expectedCount) {
                    throw new IllegalArgumentException(
                            "Please upload exactly " + expectedCount + " custom image(s) for "
                                    + product.getTitle() + " (received " + resolvedImageUrls.size() + ")."
                    );
                }
            }

            int qty = itemReq.getQuantity() != null && itemReq.getQuantity() > 0 ? itemReq.getQuantity() : 1;
            int availableQty = sizeVariant.getQuantity() != null ? sizeVariant.getQuantity() : 0;
            if (availableQty < qty) {
                throw new IllegalStateException("Insufficient stock for " + product.getTitle());
            }

            // Deduct ordered quantity from ProductSizeVariant stock
            sizeVariant.setQuantity(availableQty - qty);
            productSizeVariantRepo.save(sizeVariant);

            BigDecimal baseUnitPrice = sizeVariant.getEffectivePrice();

            // Extras are priced from the database; prices and names sent by the browser are ignored
            PackageOption packageOption = resolvePackageOption(product, itemReq.getPackageOptionId());
            BigDecimal pkgExtra = packageOption != null ? zeroIfNull(packageOption.getPrice()) : BigDecimal.ZERO;
            BigDecimal msgExtra = resolvePersonalizationPrice(product, itemReq, resolvedImageUrls);

            BigDecimal unitPrice = baseUnitPrice.add(pkgExtra).add(msgExtra);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(qty));
            subtotal = subtotal.add(lineTotal);
            totalItemQuantity += qty;

            String resolvedColor = (itemReq.getVariantColor() != null && !itemReq.getVariantColor().isBlank())
                    ? itemReq.getVariantColor().trim()
                    : (colorVariant.getColor() != null ? colorVariant.getColor().getColorName() : "Default");

            String resolvedSize = (itemReq.getVariantSize() != null && !itemReq.getVariantSize().isBlank())
                    ? itemReq.getVariantSize().trim()
                    : sizeVariant.getSize();

            String resolvedItemCode = (itemReq.getItemCode() != null && !itemReq.getItemCode().isBlank())
                    ? itemReq.getItemCode().trim()
                    : blankToNull(sizeVariant.getItemCode());

            OrderItem orderItem = OrderItem.builder()
                    .product(product)
                    .itemCode(resolvedItemCode)
                    .variantColor(resolvedColor)
                    .variantSize(blankToNull(resolvedSize))
                    .quantity(qty)
                    .unitPrice(unitPrice)
                    .packageOptionId(packageOption != null ? packageOption.getId() : null)
                    .packageCategoryTitle(packageOption != null ? packageOption.getPackageCategory().getTitle() : null)
                    .packageName(packageOption != null ? packageOption.getName() : "Default")
                    .packageImage(packageOption != null ? packageOption.getImageUrl() : null)
                    .packageExtraPrice(pkgExtra)
                    .frontMessage(blankToNull(itemReq.getFrontMessage()))
                    .backMessage(blankToNull(itemReq.getBackMessage()))
                    .additionalNotes(blankToNull(itemReq.getAdditionalNotes()))
                    .customMessageExtraPrice(msgExtra)
                    .uploadedImageUrls(resolvedImageUrls)
                    .build();

            order.addOrderItem(orderItem);
        }

        BigDecimal discountAmount = BigDecimal.ZERO;
        if (req.getDiscountCode() != null && !req.getDiscountCode().isBlank()) {
            String codeTrimmed = req.getDiscountCode().trim();
            DiscountCode discount = discountRepo.findByDiscountCodeIgnoreCase(codeTrimmed)
                    .orElseThrow(() -> new IllegalArgumentException("Invalid discount code"));

            if (discount.getExpDate() == null || !LocalDateTime.now().isBefore(discount.getExpDate())) {
                throw new IllegalArgumentException("Discount code has expired");
            }

            discountAmount = subtotal
                    .multiply(discount.getPercentage())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

            order.setDiscountCode(discount.getDiscountCode());
        }

        BigDecimal deliveryFee = totalItemQuantity == 0
                ? BigDecimal.ZERO
                : (subtotal.compareTo(FREE_SHIPPING_THRESHOLD) > 0 ? BigDecimal.ZERO : STANDARD_SHIPPING_FEE);

        BigDecimal discountedSubtotal = subtotal.subtract(discountAmount).max(BigDecimal.ZERO);
        BigDecimal finalTotal = discountedSubtotal.add(deliveryFee);

        order.setDeliveryFee(deliveryFee);
        order.setTotalAmount(finalTotal);

        Order savedOrder = orderRepo.save(order);

        return CheckoutOrderResDto.builder()
                .orderId(savedOrder.getId())
                .orderStatus(savedOrder.getOrderStatus())
                .paymentStatus(savedOrder.getPaymentStatus())
                .paymentType(savedOrder.getPaymentType())
                .deliveryFee(savedOrder.getDeliveryFee())
                .discountAmount(discountAmount)
                .totalAmount(savedOrder.getTotalAmount())
                .message("Order created with PENDING status")
                .build();
    }

    private static Stream<PackageOption> packageOptions(Product product) {
        return product.getPackageCategories().stream().flatMap(category -> category.getOptions().stream());
    }

    private static PackageOption resolvePackageOption(Product product, Long packageOptionId) {
        if (packageOptionId == null) {
            return null;
        }
        return packageOptions(product)
                .filter(option -> packageOptionId.equals(option.getId()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("The packaging you chose for " + product.getTitle()
                        + " is no longer available. Please remove the item and add it again."));
    }

    // One fee covers any mix of front message, back message and images; additional notes are free
    private BigDecimal resolvePersonalizationPrice(
            Product product, CheckoutOrderItemReqDto itemReq, List<String> imageUrls) {
        boolean hasFront = blankToNull(itemReq.getFrontMessage()) != null;
        boolean hasBack = blankToNull(itemReq.getBackMessage()) != null;
        boolean hasNotes = blankToNull(itemReq.getAdditionalNotes()) != null;
        boolean hasImages = !imageUrls.isEmpty();

        if ((hasFront && !product.isAllowFrontMessage())
                || (hasBack && !product.isAllowBackMessage())
                || (hasNotes && !product.isAllowAdditionalNotes())
                || (hasImages && !product.isAllowImageUpload())) {
            throw new IllegalArgumentException("The personalization you chose for " + product.getTitle()
                    + " is no longer available. Please remove the item and add it again.");
        }
        return hasFront || hasBack || hasImages ? zeroIfNull(product.getCustomMessagePrice()) : BigDecimal.ZERO;
    }

    private static BigDecimal zeroIfNull(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    private List<String> resolveUploadedImageUrls(CheckoutOrderItemReqDto itemReq) {
        List<String> urls = new ArrayList<>();
        if (itemReq.getUploadedImageUrls() != null) {
            for (String url : itemReq.getUploadedImageUrls()) {
                String cleaned = blankToNull(url);
                if (cleaned != null) {
                    urls.add(cleaned);
                }
            }
        }
        if (urls.isEmpty()) {
            String singleUrl = blankToNull(itemReq.getUploadedImageUrl());
            if (singleUrl != null) {
                urls.add(singleUrl);
            }
        }
        return urls;
    }

    private User getAuthenticatedUserOrNull() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal() == null) {
            return null;
        }

        String email = null;
        Object principal = auth.getPrincipal();
        if (principal instanceof UserPrincipal userPrincipal) {
            email = userPrincipal.getUser().getEmail();
        } else if (principal instanceof UserDetails userDetails) {
            email = userDetails.getUsername();
        } else if (principal instanceof String str && !"anonymousUser".equalsIgnoreCase(str)) {
            email = str;
        }

        if (email == null || email.isBlank()) {
            return null;
        }

        return userRepo.findByEmail(email);
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}