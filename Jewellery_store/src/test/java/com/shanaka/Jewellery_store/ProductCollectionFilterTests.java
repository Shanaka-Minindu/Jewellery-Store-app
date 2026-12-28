package com.shanaka.Jewellery_store;

import com.shanaka.Jewellery_store.dto.AllProductResDto;
import com.shanaka.Jewellery_store.dto.AllProductsReqWithFiltersDto;
import com.shanaka.Jewellery_store.dto.ProductPageResDto;
import com.shanaka.Jewellery_store.dto.ProductSort;
import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.service.ProductService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@ActiveProfiles("test")
@TestPropertySource("classpath:in-memory-test.properties")
@SpringBootTest
@Transactional
class ProductCollectionFilterTests {

    @Autowired
    private ProductService productService;
    @Autowired
    private EntityManager entityManager;

    private Category category;
    private ProductColor color;

    @BeforeEach
    void createProducts() {
        category = Category.builder().name("Rings").forUnder(ForUnder.MALE).build();
        color = ProductColor.builder().colorName("Gold").colorCode("#ffd700").build();
        entityManager.persist(category);
        entityManager.persist(color);

        save("Plain", false, false, size(null, null));
        save("New", true, false, size(null, null));
        save("Hidden new", true, true, size(null, null));
        save("Zero sale price", false, false, size("0", null));
        save("Discount only", false, false, size(null, "10"));
        save("Sale", false, false, size("80", null));
        save("Sale on two sizes", false, false, size("80", null), size("70", null), size(null, null));
        save("Hidden sale", false, true, size("80", null));
        entityManager.flush();
    }

    @Test
    void latestDropShowsOnlyVisibleNewArrivals() {
        AllProductsReqWithFiltersDto request = new AllProductsReqWithFiltersDto();
        request.setNewArrival(true);
        assertEquals(List.of("New"), titles(request));
    }

    @Test
    void flashSaleShowsOnlyVisibleProductsWithASalePrice() {
        AllProductsReqWithFiltersDto request = new AllProductsReqWithFiltersDto();
        request.setOnSale(true);
        assertEquals(List.of("Sale", "Sale on two sizes"), titles(request));
    }

    @Test
    void stockFilterSeparatesProductsYouCanBuyFromSoldOutOnes() {
        save("Sold out", false, false, stock(0), stock(0));
        save("One size left", false, false, stock(0), stock(3));
        entityManager.flush();

        AllProductsReqWithFiltersDto request = new AllProductsReqWithFiltersDto();
        request.setInStock(false);
        assertEquals(List.of("Sold out"), titles(request));

        request.setInStock(true);
        List<String> inStock = titles(request);
        assertTrue(inStock.contains("One size left"));
        assertFalse(inStock.contains("Sold out"));
        assertEquals(7, inStock.size());
    }

    @Test
    void pagesCoverEveryProductOnceAndReportTotals() {
        for (int i = 0; i < 14; i++) {
            save("Extra " + i, false, false, size("50", null), size("60", null));
        }
        entityManager.flush();

        AllProductsReqWithFiltersDto request = new AllProductsReqWithFiltersDto();
        request.setOnSale(true);
        request.setProductsPerPage(8);
        Set<Long> seen = new HashSet<>();
        for (int page = 0; page < 2; page++) {
            request.setPageNumber(page);
            ProductPageResDto result = productService.getStoreProducts(request);
            assertEquals(16, result.getTotalProducts());
            assertEquals(2, result.getTotalPages());
            result.getProducts().forEach(product -> seen.add(product.getId()));
        }
        assertEquals(16, seen.size());
    }

    @Test
    void priceFilterUsesThePriceTheCustomerPays() {
        save("Reduced to 750", false, false, sizeAt("1000", "750", null));
        save("Discounted to 760", false, false, sizeAt("950", null, "20"));
        save("Full 1000", false, false, sizeAt("1000", null, null));
        entityManager.flush();

        AllProductsReqWithFiltersDto request = new AllProductsReqWithFiltersDto();
        request.setLeastPrice(new BigDecimal("750"));
        request.setMaxPrice(new BigDecimal("760"));
        assertEquals(List.of("Discounted to 760", "Reduced to 750"), titles(request));
    }

    @Test
    void sortsByThePriceShownOnTheCard() {
        Category necklaces = Category.builder().name("Necklaces").forUnder(ForUnder.MALE).build();
        entityManager.persist(necklaces);
        category = necklaces;
        save("Full 60", false, false, sizeAt("60", null, null));
        save("Sale 50", false, false, sizeAt("200", "50", "90"));
        save("Discount to 55", false, false, sizeAt("110", "0", "50"));
        save("From 40", false, false, sizeAt("300", null, null), sizeAt("40", null, null));
        Product hiddenPrice = save("Hidden price", false, false, sizeAt("1", null, null));
        hiddenPrice.setHidePrice(true);
        entityManager.flush();

        assertEquals(List.of("From 40", "Sale 50", "Discount to 55", "Full 60", "Hidden price"),
                sorted(necklaces, ProductSort.PRICE_LOW_TO_HIGH));
        assertEquals(List.of("Full 60", "Discount to 55", "Sale 50", "From 40", "Hidden price"),
                sorted(necklaces, ProductSort.PRICE_HIGH_TO_LOW));
        assertEquals(List.of("Hidden price", "From 40", "Discount to 55", "Sale 50", "Full 60"),
                sorted(necklaces, ProductSort.NEWEST));
    }

    @Test
    void bestSellingCountsUnitsAndIgnoresCancelledFailedAndRefundedOrders() {
        Category necklaces = Category.builder().name("Necklaces").forUnder(ForUnder.MALE).build();
        entityManager.persist(necklaces);
        category = necklaces;
        Product five = save("Five sold", false, false, size(null, null));
        Product three = save("Three sold", false, false, size(null, null));
        Product undone = save("Only undone orders", false, false, size(null, null));
        save("Never sold", false, false, size(null, null));
        order(three, 1, OrderStatus.DELIVERED, PaymentStatus.PAID);
        order(three, 2, OrderStatus.PENDING, PaymentStatus.PENDING);
        order(five, 5, OrderStatus.NEW, PaymentStatus.PENDING);
        order(undone, 50, OrderStatus.CANCELLED, PaymentStatus.PENDING);
        order(undone, 50, OrderStatus.PENDING, PaymentStatus.FAILED);
        order(undone, 50, OrderStatus.DELIVERED, PaymentStatus.REFUNDED);
        entityManager.flush();

        assertEquals(List.of("Five sold", "Three sold", "Never sold", "Only undone orders"),
                sorted(necklaces, ProductSort.BEST_SELLING));
    }

    private List<String> sorted(Category within, ProductSort sort) {
        AllProductsReqWithFiltersDto request = new AllProductsReqWithFiltersDto();
        request.setCategoryIds(List.of(within.getId()));
        request.setInStock(true); // also covers sorting together with a variant filter
        request.setSort(sort);
        return productService.getStoreProducts(request).getProducts().stream()
                .map(AllProductResDto::getTitle).toList();
    }

    private void order(Product product, int quantity, OrderStatus status, PaymentStatus payment) {
        Order order = Order.builder().firstName("Test").lastName("Customer").address("1 Test Road")
                .city("Colombo").phone("0700000000").totalAmount(BigDecimal.TEN)
                .orderStatus(status).paymentStatus(payment).paymentId("test")
                .paymentType(PaymentType.CASH_ON_DELIVERY).build();
        order.addOrderItem(OrderItem.builder().product(product).variantColor("Gold")
                .quantity(quantity).unitPrice(BigDecimal.TEN).build());
        entityManager.persist(order);
    }

    private static ProductSizeVariant sizeAt(String sellingPrice, String salePrice, String discount) {
        ProductSizeVariant size = size(salePrice, discount);
        size.setSellingPrice(new BigDecimal(sellingPrice));
        return size;
    }

    private List<String> titles(AllProductsReqWithFiltersDto request) {
        return productService.getStoreProducts(request).getProducts().stream()
                .map(AllProductResDto::getTitle).sorted().toList();
    }

    private Product save(String title, boolean isNew, boolean hidden, ProductSizeVariant... sizes) {
        Product product = Product.builder().title(title).productUnderFor(ForUnder.MALE)
                .isNewArrival(isNew).isHidden(hidden).category(category).build();
        ProductColorVariant variant = ProductColorVariant.builder().isPrimary(true).color(color).build();
        for (ProductSizeVariant size : sizes) {
            variant.addSizeVariant(size);
        }
        product.addVariant(variant);
        entityManager.persist(product);
        return product;
    }

    private static ProductSizeVariant stock(int quantity) {
        ProductSizeVariant size = size(null, null);
        size.setQuantity(quantity);
        return size;
    }

    private static ProductSizeVariant size(String salePrice, String discount) {
        return ProductSizeVariant.builder()
                .itemCode(UUID.randomUUID().toString().substring(0, 20))
                .quantity(5)
                .sellingPrice(new BigDecimal("100"))
                .salePrice(salePrice == null ? null : new BigDecimal(salePrice))
                .discount(discount == null ? null : new BigDecimal(discount))
                .build();
    }
}
