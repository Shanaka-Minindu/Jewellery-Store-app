package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.model.Order;
import com.shanaka.Jewellery_store.model.OrderStatus;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.PostUpdate;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

/**
 * Publishes a NewOrderEvent whenever an order becomes NEW, whichever code changed it.
 * An order moved back from PACKED to NEW is not a new order, so it is ignored.
 */
@Component
@RequiredArgsConstructor
public class NewOrderListener {

    private final ApplicationEventPublisher events;

    @PostLoad
    void rememberStatus(Order order) {
        order.setSavedStatus(order.getOrderStatus());
    }

    @PostPersist
    @PostUpdate
    void publishIfNew(Order order) {
        OrderStatus previous = order.getSavedStatus();
        order.setSavedStatus(order.getOrderStatus());
        if (order.getOrderStatus() == OrderStatus.NEW
                && (previous == null || previous == OrderStatus.PENDING)) {
            events.publishEvent(new NewOrderEvent(order.getId(), order.getTotalAmount(), order.getPaymentType()));
        }
    }
}
