package com.shanaka.Jewellery_store;

import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.repo.OrderRepo;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

/** Sends to a fake WhatsApp server on this computer. Not @Transactional, because alerts wait for a commit. */
@ActiveProfiles("test")
@TestPropertySource("classpath:in-memory-test.properties")
@SpringBootTest
class WhatsAppOrderAlertTests {

    private static final BlockingQueue<String> REQUESTS = new LinkedBlockingQueue<>();
    private static volatile int responseStatus = 200;
    private static HttpServer server;

    @Autowired
    private OrderRepo orderRepo;
    @Autowired
    private TransactionTemplate transaction;

    @DynamicPropertySource
    static void fakeWhatsApp(DynamicPropertyRegistry registry) throws Exception {
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/", exchange -> {
            String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            REQUESTS.add(exchange.getRequestURI() + " "
                    + exchange.getRequestHeaders().getFirst("Authorization") + " " + body);
            exchange.sendResponseHeaders(responseStatus, -1);
            exchange.close();
        });
        server.start();
        registry.add("app.whatsapp.api-url", () -> "http://localhost:" + server.getAddress().getPort());
        registry.add("app.whatsapp.phone-number-id", () -> "12345");
        registry.add("app.whatsapp.access-token", () -> "test-token");
        registry.add("app.whatsapp.alert-to", () -> "+94 70 000 0000");
    }

    @AfterEach
    void cleanUp() {
        orderRepo.deleteAll();
        REQUESTS.clear();
        responseStatus = 200;
    }

    @AfterAll
    static void stopServer() {
        server.stop(0);
    }

    @Test
    void alertIsSentOnceWhenAPendingOrderBecomesNew() throws Exception {
        Long id = save(OrderStatus.PENDING);
        assertNoAlert();

        setStatus(id, OrderStatus.NEW);
        String request = REQUESTS.poll(5, TimeUnit.SECONDS);
        assertNotNull(request);
        assertTrue(request.startsWith("/12345/messages Bearer test-token "), request);
        assertTrue(request.contains("\"to\":\"94700000000\""), request);
        assertTrue(request.contains("\"name\":\"new_order_alert\""), request);
        int number = request.indexOf("\"" + id + "\"");
        int total = request.indexOf("\"12,500.00\"");
        int payment = request.indexOf("\"Cash on delivery\"");
        assertTrue(number > 0 && number < total && total < payment, request);
        assertFalse(request.contains("Customer"), request);

        transaction.executeWithoutResult(tx -> orderRepo.findById(id).orElseThrow().setCity("Kandy"));
        assertNoAlert();
    }

    @Test
    void alertIsSentWhenAnOrderIsCreatedAsNew() throws Exception {
        save(OrderStatus.NEW);
        assertNotNull(REQUESTS.poll(5, TimeUnit.SECONDS));
        assertNoAlert();
    }

    @Test
    void movingAPackedOrderBackToNewSendsNothing() throws Exception {
        Long id = save(OrderStatus.PACKED);
        setStatus(id, OrderStatus.NEW);
        assertNoAlert();
    }

    @Test
    void anOrderThatFailsToSaveSendsNothing() throws Exception {
        transaction.executeWithoutResult(tx -> {
            orderRepo.saveAndFlush(order(OrderStatus.NEW));
            tx.setRollbackOnly();
        });
        assertNoAlert();
    }

    @Test
    void theOrderIsKeptWhenWhatsAppFails() throws Exception {
        responseStatus = 500;
        Long id = save(OrderStatus.NEW);
        assertNotNull(REQUESTS.poll(5, TimeUnit.SECONDS));
        assertEquals(OrderStatus.NEW, orderRepo.findById(id).orElseThrow().getOrderStatus());
    }

    private static void assertNoAlert() throws InterruptedException {
        assertNull(REQUESTS.poll(700, TimeUnit.MILLISECONDS));
    }

    private Long save(OrderStatus status) {
        return orderRepo.save(order(status)).getId();
    }

    private void setStatus(Long id, OrderStatus status) {
        transaction.executeWithoutResult(tx -> orderRepo.findById(id).orElseThrow().setOrderStatus(status));
    }

    private static Order order(OrderStatus status) {
        return Order.builder().firstName("Test").lastName("Customer").address("1 Test Road").city("Colombo")
                .phone("0700000000").totalAmount(new BigDecimal("12500")).orderStatus(status)
                .paymentStatus(PaymentStatus.PENDING).paymentType(PaymentType.CASH_ON_DELIVERY).build();
    }
}
