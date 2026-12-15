package com.homekitchen.backend.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import com.homekitchen.backend.model.Order;
import com.homekitchen.backend.model.OrderItem;
import com.homekitchen.backend.repository.OrderRepository;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    // =========================================
    // SSE EMITTERS
    // =========================================

    private final List<SseEmitter> emitters =
            new CopyOnWriteArrayList<>();

    public OrderService(
            OrderRepository orderRepository
    ) {

        this.orderRepository = orderRepository;
    }

    // =========================================
    // CREATE SSE CONNECTION
    // =========================================

    public SseEmitter createEmitter() {

        SseEmitter emitter =
                new SseEmitter(Long.MAX_VALUE);

        emitters.add(emitter);

        emitter.onCompletion(() ->
                emitters.remove(emitter)
        );

        emitter.onTimeout(() ->
                emitters.remove(emitter)
        );

        emitter.onError((ex) ->
                emitters.remove(emitter)
        );

        return emitter;
    }

    // =========================================
    // SEND NEW ORDER EVENT
    // =========================================

    private void sendOrderEvent(
            Order order
    ) {

        List<SseEmitter> deadEmitters =
                new CopyOnWriteArrayList<>();

        for (SseEmitter emitter : emitters) {

            try {

                emitter.send(
                        SseEmitter.event()
                                .name("new-order")
                                .data(order)
                );

            } catch (IOException | IllegalStateException e) {

                deadEmitters.add(emitter);
            }
        }

        emitters.removeAll(deadEmitters);
    }

    // =========================================
    // PLACE ORDER
    // =========================================

    public Order placeOrder(Order order) {

        if (order.getItems() == null || order.getItems().isEmpty()) {
            throw new IllegalArgumentException("Order must contain at least one item");
        }

        order.setStatus("PENDING");

        order.setCreatedAt(
                LocalDateTime.now()
        );

        double total = 0;

        for (OrderItem item : order.getItems()) {
            if (item.getQuantity() <= 0) {
                throw new IllegalArgumentException("Item quantity must be greater than zero");
            }
            if (item.getPrice() < 0) {
                throw new IllegalArgumentException("Item price cannot be negative");
            }

            item.setOrder(order);

            total +=
                    item.getPrice()
                            * item.getQuantity();
        }

        order.setTotalPrice(total);

        Order savedOrder =
                orderRepository.save(order);

        // =========================================
        // INSTANT ADMIN UPDATE
        // =========================================

        sendOrderEvent(savedOrder);

        return savedOrder;
    }

    // =========================================
    // GET ALL ORDERS
    // =========================================

    public List<Order> getAllOrders() {

        return orderRepository.findAll();
    }

    // =========================================
    // GET ORDER BY ID
    // =========================================

    public Order getOrderById(Long id) {

        return orderRepository.findById(id)

                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Order not found"
                        )
                );
    }

    // =========================================
    // UPDATE ORDER STATUS
    // =========================================

    public Order updateOrder(
            Long id,
            Order updatedOrder
    ) {
        if (updatedOrder == null || updatedOrder.getStatus() == null || updatedOrder.getStatus().isBlank()) {
            throw new IllegalArgumentException("Order status cannot be empty");
        }

        Order existingOrder =
                orderRepository.findById(id)

                        .orElseThrow(() ->
                                new NoSuchElementException(
                                        "Order not found"
                                )
                        );

        existingOrder.setStatus(
                updatedOrder.getStatus().trim().toUpperCase()
        );

        return orderRepository.save(
                existingOrder
        );
    }

    // =========================================
    // DELETE ALL ORDERS
    // =========================================

    public void deleteAllOrders() {

        orderRepository.deleteAll();
    }

    // =========================================
    // DELETE ORDER
    // =========================================

    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new NoSuchElementException("Order not found");
        }
        orderRepository.deleteById(id);
    }
}