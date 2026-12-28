package com.shanaka.Jewellery_store;

import com.shanaka.Jewellery_store.dto.CheckoutOrderItemReqDto;
import com.shanaka.Jewellery_store.dto.CheckoutOrderReqDto;
import com.shanaka.Jewellery_store.dto.RevalidatedCartItemDto;
import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.service.CheckoutService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@ActiveProfiles("test")
@TestPropertySource("classpath:in-memory-test.properties")
@SpringBootTest
@Transactional
class CheckoutPriceTests {

    private static final BigDecimal SHIPPING = new BigDecimal("299");

    @Autowired
    private CheckoutService checkoutService;
    @Autowired
    private EntityManager entityManager;

    @Test
    void percentageDiscountIsCharged() {
        assertCharged("900.00", size("1000", null, "10"));
    }

    @Test
    void discountIsRoundedToTheCent() {
        assertCharged("849.99", size("999.99", null, "15"));
    }

    @Test
    void salePriceWinsOverPercentageDiscount() {
        assertCharged("750.00", size("1000", "750", "10"));
    }

    @Test
    void zeroSalePriceAndDiscountChargeTheFullPrice() {
        assertCharged("1000.00", size("1000", "0", "0"));
    }

    @Test
    void extrasArePricedFromTheDatabaseNotTheRequest() {
        ProductSizeVariant size = size("1000", null, null);
        PackageOption box = offerExtras(size);

        RevalidatedCartItemDto shown = checkoutService.revalidateCartItems(List.of(size.getId())).get(0);
        assertEquals(0, new BigDecimal("250").compareTo(shown.getPackagePrices().get(box.getId())));
        assertEquals(0, new BigDecimal("150").compareTo(shown.getCustomMessagePrice()));

        Order order = place(CheckoutOrderItemReqDto.builder().variantId(size.getId()).quantity(2)
                .packageOptionId(box.getId()).packageExtraPrice(BigDecimal.ZERO)
                .frontMessage("Hello").backMessage("Again").customMessageExtraPrice(BigDecimal.ONE));

        assertEquals(0, new BigDecimal("3099").compareTo(order.getTotalAmount()));
        assertEquals("Velvet box", order.getOrderItems().get(0).getPackageName());
    }

    @Test
    void namingPaidPackagingWithoutChoosingItGivesDefaultPackaging() {
        ProductSizeVariant size = size("1000", null, null);
        offerExtras(size);

        Order order = place(CheckoutOrderItemReqDto.builder().variantId(size.getId()).quantity(1)
                .packageName("Velvet box").packageCategoryTitle("Gift boxes").packageImage("box.png"));

        OrderItem item = order.getOrderItems().get(0);
        assertEquals("Default", item.getPackageName());
        assertNull(item.getPackageCategoryTitle());
        assertNull(item.getPackageImage());
    }

    @Test
    void extrasTheProductDoesNotOfferAreRefused() {
        ProductSizeVariant size = size("1000", null, null);
        PackageCategory other = PackageCategory.builder().title("Other").forUnder(ForUnder.MALE).build();
        PackageOption notOffered = PackageOption.builder().name("Free bag").price(BigDecimal.ZERO).build();
        other.addOption(notOffered);
        entityManager.persist(other);
        entityManager.flush();

        assertThrows(IllegalArgumentException.class, () -> place(CheckoutOrderItemReqDto.builder()
                .variantId(size.getId()).quantity(1).packageOptionId(notOffered.getId())));
        assertThrows(IllegalArgumentException.class, () -> place(CheckoutOrderItemReqDto.builder()
                .variantId(size.getId()).quantity(1).frontMessage("Hello")));
        assertThrows(IllegalArgumentException.class, () -> place(CheckoutOrderItemReqDto.builder()
                .variantId(size.getId()).quantity(1).uploadedImageUrl("https://example.com/a.png")));
    }

    private PackageOption offerExtras(ProductSizeVariant size) {
        PackageCategory boxes = PackageCategory.builder().title("Gift boxes").forUnder(ForUnder.MALE).build();
        PackageOption box = PackageOption.builder().name("Velvet box").price(new BigDecimal("250")).build();
        boxes.addOption(box);
        entityManager.persist(boxes);
        Product product = size.getColorVariant().getProduct();
        product.addPackageCategory(boxes);
        product.setAllowFrontMessage(true);
        product.setAllowBackMessage(true);
        product.setCustomMessagePrice(new BigDecimal("150"));
        entityManager.flush();
        return box;
    }

    private Order place(CheckoutOrderItemReqDto.CheckoutOrderItemReqDtoBuilder item) {
        Long id = checkoutService.placeOrder(CheckoutOrderReqDto.builder()
                .firstName("Test").lastName("Customer").address("1 Test Road").city("Colombo")
                .phone("0700000000").paymentType(PaymentType.CASH_ON_DELIVERY)
                .items(List.of(item.build())).build()).getOrderId();
        return entityManager.find(Order.class, id);
    }

    // The checkout page shows the revalidated price, so it has to equal what the order charges
    private void assertCharged(String expected, ProductSizeVariant size) {
        BigDecimal price = new BigDecimal(expected);
        RevalidatedCartItemDto shown = checkoutService.revalidateCartItems(List.of(size.getId())).get(0);
        assertEquals(0, price.compareTo(shown.getEffectivePrice()));

        BigDecimal two = BigDecimal.valueOf(2);
        BigDecimal total = checkoutService.placeOrder(CheckoutOrderReqDto.builder()
                .email("guest@example.com").firstName("Test").lastName("Customer")
                .address("1 Test Road").city("Colombo").phone("0700000000")
                .paymentType(PaymentType.CASH_ON_DELIVERY)
                .items(List.of(CheckoutOrderItemReqDto.builder()
                        .variantId(size.getId()).quantity(2).build()))
                .build()).getTotalAmount();
        assertEquals(0, price.multiply(two).add(SHIPPING).compareTo(total), "charged " + total);
    }

    private ProductSizeVariant size(String sellingPrice, String salePrice, String discount) {
        Category category = Category.builder().name("Rings").forUnder(ForUnder.MALE).build();
        ProductColor color = ProductColor.builder().colorName("Gold").colorCode("#ffd700").build();
        entityManager.persist(category);
        entityManager.persist(color);

        ProductSizeVariant size = ProductSizeVariant.builder().itemCode("TEST-1").quantity(5)
                .sellingPrice(new BigDecimal(sellingPrice))
                .salePrice(salePrice == null ? null : new BigDecimal(salePrice))
                .discount(discount == null ? null : new BigDecimal(discount))
                .build();
        ProductColorVariant variant = ProductColorVariant.builder().isPrimary(true).color(color).build();
        variant.addSizeVariant(size);
        Product product = Product.builder().title("Ring").productUnderFor(ForUnder.MALE).category(category).build();
        product.addVariant(variant);
        entityManager.persist(product);
        entityManager.flush();
        return size;
    }
}
