package com.shanaka.Jewellery_store;

import com.shanaka.Jewellery_store.dto.CarouselItemReqDto;
import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.repo.HeroCarouselItemRepo;
import com.shanaka.Jewellery_store.repo.OrderRepo;
import com.shanaka.Jewellery_store.service.AdminOrderService;
import com.shanaka.Jewellery_store.service.HeroCarouselService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// Not @Transactional: files are only deleted once the database change has really been committed
@ActiveProfiles("test")
@TestPropertySource(locations = "classpath:in-memory-test.properties",
        // Its own database, because these tests really save their data
        properties = "spring.datasource.url=jdbc:h2:mem:file-cleanup;MODE=MySQL")
@SpringBootTest
class FileCleanupTests {

    @MockitoBean
    private S3Client s3Client;
    @Autowired
    private HeroCarouselService carouselService;
    @Autowired
    private AdminOrderService orderService;
    @Autowired
    private HeroCarouselItemRepo carouselRepo;
    @Autowired
    private OrderRepo orderRepo;
    @Autowired
    private EntityManager entityManager;
    @Autowired
    private TransactionTemplate transaction;
    @Value("${aws.s3.bucket-name}")
    private String bucket;

    @AfterEach
    void cleanUp() {
        orderRepo.deleteAll();
        carouselRepo.deleteAll();
        transaction.executeWithoutResult(
                status -> entityManager.createQuery("delete from OtherBillAddress").executeUpdate());
    }

    @Test
    void deletingASlideDeletesItsFile() {
        Long id = slide(url("products/slide.mp4"));

        carouselService.deleteCarouselItem(id);

        assertDeleted("products/slide.mp4");
    }

    @Test
    void aFileAnotherSlideUsesIsKeptUntilTheLastOneIsDeleted() {
        Long first = slide(url("products/shared.png"));
        Long second = slide(url("products/shared.png"));

        carouselService.deleteCarouselItem(first);
        assertNothingDeleted();

        carouselService.deleteCarouselItem(second);
        assertDeleted("products/shared.png");
    }

    @Test
    void replacingASlidesPictureDeletesOnlyTheOldOne() {
        Long id = slide(url("products/old.png"));

        carouselService.updateCarouselItem(id, slideRequest(url("products/old.png")));
        assertNothingDeleted();

        carouselService.updateCarouselItem(id, slideRequest(url("products/new.png")));
        assertDeleted("products/old.png");
    }

    @Test
    void filesOutsideOurBucketAreNeverTouched() {
        carouselService.deleteCarouselItem(slide("https://example.com/picture.png"));
        carouselService.deleteCarouselItem(slide("https://someone-else.s3.us-east-1.amazonaws.com/picture.png"));

        assertNothingDeleted();
    }

    @Test
    void aFailedDeleteKeepsTheFile() {
        Long id = slide(url("products/kept.png"));

        transaction.executeWithoutResult(status -> {
            carouselService.deleteCarouselItem(id);
            status.setRollbackOnly();
        });

        assertTrue(carouselRepo.existsById(id));
        assertNothingDeleted();
    }

    @Test
    void anOrderCancelledThirtyDaysAgoIsDeletedWithItsUploads() {
        Long id = order(OrderStatus.CANCELLED, LocalDateTime.now().minusDays(30).minusMinutes(1),
                url("order-customizations/photo.png"), url("products/ring.png"));

        orderService.deleteCancelledOrder(id);

        assertFalse(orderRepo.existsById(id));
        assertEquals(0L, count("OrderItem"));
        assertEquals(0L, count("OtherBillAddress"));
        // The product photo's address could only be there if someone tampered with the request
        assertDeleted("order-customizations/photo.png");
    }

    @Test
    void anUploadAnotherOrderUsesIsKept() {
        LocalDateTime old = LocalDateTime.now().minusDays(40);
        Long first = order(OrderStatus.CANCELLED, old, url("order-customizations/same.png"));
        order(OrderStatus.DELIVERED, null, url("order-customizations/same.png"));

        orderService.deleteCancelledOrder(first);

        assertNothingDeleted();
    }

    @Test
    void newerOrActiveOrdersAreRefused() {
        Long recent = order(OrderStatus.CANCELLED, LocalDateTime.now().minusDays(30).plusMinutes(5));
        Long noTimeRecorded = order(OrderStatus.CANCELLED, null);
        Long delivered = order(OrderStatus.DELIVERED, LocalDateTime.now().minusDays(90));

        for (Long id : List.of(recent, noTimeRecorded, delivered)) {
            ResponseStatusException refusal = assertThrows(ResponseStatusException.class,
                    () -> orderService.deleteCancelledOrder(id));
            assertEquals(HttpStatus.CONFLICT, refusal.getStatusCode());
            assertTrue(orderRepo.existsById(id));
        }
    }

    @Test
    void cancellingStartsTheThirtyDays() {
        Long id = order(OrderStatus.PENDING, null);
        assertNull(orderService.getPendingOrders(null).get(0).getDeletableAt());

        transaction.executeWithoutResult(status -> orderService.releaseBackItemsToStore(id));

        LocalDateTime deletableAt = orderService.getCancelledOrders(null).get(0).getDeletableAt();
        assertTrue(deletableAt.isAfter(LocalDateTime.now().plusDays(29)));
        assertTrue(deletableAt.isBefore(LocalDateTime.now().plusDays(31)));
    }

    @Test
    void adminListsShowOrdersWithTheirItems() {
        order(OrderStatus.PENDING, null, url("order-customizations/a.png"));
        order(OrderStatus.CANCELLED, LocalDateTime.now(), url("order-customizations/b.png"));

        assertEquals("Ring", orderService.getPendingOrders(null).get(0).getItems().get(0).getProductName());
        assertEquals("Ring", orderService.getCancelledOrders(null).get(0).getItems().get(0).getProductName());
    }

    private String url(String key) {
        return "https://" + bucket + ".s3.us-east-1.amazonaws.com/" + key;
    }

    private CarouselItemReqDto slideRequest(String mediaUrl) {
        CarouselItemReqDto request = new CarouselItemReqDto();
        request.setMainTitle("Slide");
        request.setMediaUrl(mediaUrl);
        return request;
    }

    private Long slide(String mediaUrl) {
        return carouselService.createCarouselItem(slideRequest(mediaUrl)).getId();
    }

    private Long order(OrderStatus status, LocalDateTime cancelledAt, String... uploads) {
        return transaction.execute(tx -> {
            OtherBillAddress bill = OtherBillAddress.builder().firstName("A").lastName("B")
                    .address("1 Test Road").city("Colombo").phone("0700000000").build();
            entityManager.persist(bill);
            Order order = Order.builder().firstName("A").lastName("B").address("1 Test Road").city("Colombo")
                    .phone("0700000000").totalAmount(BigDecimal.TEN).orderStatus(status)
                    .paymentStatus(PaymentStatus.PENDING).paymentType(PaymentType.ONLINE_GATEWAY)
                    .otherBillAddress(bill).cancelledAt(cancelledAt).build();
            if (uploads.length > 0) {
                order.addOrderItem(OrderItem.builder().product(product()).variantColor("Gold").quantity(1)
                        .unitPrice(BigDecimal.TEN).uploadedImageUrls(List.of(uploads)).build());
            }
            entityManager.persist(order);
            return order.getId();
        });
    }

    private Product product() {
        Category category = Category.builder().name("Rings " + System.nanoTime()).forUnder(ForUnder.MALE).build();
        entityManager.persist(category);
        Product product = Product.builder().title("Ring").productUnderFor(ForUnder.MALE).category(category).build();
        entityManager.persist(product);
        return product;
    }

    private long count(String entity) {
        return entityManager.createQuery("select count(e) from " + entity + " e", Long.class).getSingleResult();
    }

    private void assertDeleted(String key) {
        verify(s3Client).deleteObject(DeleteObjectRequest.builder().bucket(bucket).key(key).build());
        verifyNoMoreInteractions(s3Client);
    }

    private void assertNothingDeleted() {
        verify(s3Client, never()).deleteObject(any(DeleteObjectRequest.class));
    }
}
