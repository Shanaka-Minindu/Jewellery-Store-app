package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.PaymentType;
import com.shanaka.Jewellery_store.repo.OrderRepo;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

/** Sends the shop owner a WhatsApp message for each new order, through Meta's WhatsApp Cloud API. */
@Service
@Slf4j
public class WhatsAppOrderAlertService {

    private final OrderRepo orderRepo;
    private final RestClient restClient;
    private final String phoneNumberId;
    private final String accessToken;
    private final String recipient;
    private final String template;
    private final String templateLanguage;

    public WhatsAppOrderAlertService(
            OrderRepo orderRepo,
            @Value("${app.whatsapp.api-url}") String apiUrl,
            @Value("${app.whatsapp.phone-number-id}") String phoneNumberId,
            @Value("${app.whatsapp.access-token}") String accessToken,
            @Value("${app.whatsapp.alert-to}") String alertTo,
            @Value("${app.whatsapp.template}") String template,
            @Value("${app.whatsapp.template-language}") String templateLanguage) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(10));
        requestFactory.setReadTimeout(Duration.ofSeconds(10));

        this.orderRepo = orderRepo;
        this.restClient = RestClient.builder().baseUrl(apiUrl).requestFactory(requestFactory).build();
        this.phoneNumberId = phoneNumberId.trim();
        this.accessToken = accessToken.trim();
        this.recipient = alertTo.replaceAll("\\D", "");
        this.template = template;
        this.templateLanguage = templateLanguage;
    }

    // Runs after the order is saved and in the background, so WhatsApp can never delay or fail an order
    @Async
    @TransactionalEventListener
    public void sendAlert(NewOrderEvent order) {
        if (phoneNumberId.isEmpty() || accessToken.isEmpty() || recipient.isEmpty()) {
            log.warn("WhatsApp is not configured (app.whatsapp), no alert sent for order {}", order.orderId());
            return;
        }

        try {
            restClient.post()
                    .uri("/{phoneNumberId}/messages", phoneNumberId)
                    .headers(headers -> headers.setBearerAuth(accessToken))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(message(order))
                    .retrieve()
                    .toBodilessEntity();
            log.info("WhatsApp accepted the alert for order {}", order.orderId());
        } catch (Exception e) {
            log.error("Could not send the WhatsApp alert for order {}", order.orderId(), e);
        }
    }

    private static String paymentLabel(PaymentType paymentType) {
        return switch (paymentType) {
            case ONLINE_GATEWAY -> "Online";
            case CASH_ON_DELIVERY -> "Cash on delivery";
            case BANK_TRANSFER -> "Bank transfer";
        };
    }

    // Only order facts are sent, never the customer's name, phone number or address
    private Map<String, Object> message(NewOrderEvent order) {
        List<Map<String, String>> values = Stream.of(
                        order.orderId().toString(),
                        String.valueOf(orderRepo.countUnits(order.orderId())),
                        String.format("%,.2f", order.totalAmount()),
                        paymentLabel(order.paymentType()))
                .map(text -> Map.of("type", "text", "text", text))
                .toList();

        return Map.of(
                "messaging_product", "whatsapp",
                "to", recipient,
                "type", "template",
                "template", Map.of(
                        "name", template,
                        "language", Map.of("code", templateLanguage),
                        "components", List.of(Map.of("type", "body", "parameters", values))));
    }
}
