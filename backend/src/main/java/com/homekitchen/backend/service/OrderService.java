package com.homekitchen.backend.service;

import com.homekitchen.backend.model.Order;
import com.homekitchen.backend.model.OrderItem;
import com.homekitchen.backend.repository.OrderRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    public OrderService(
            OrderRepository orderRepository
    ) {

        this.orderRepository = orderRepository;
    }

    // =========================================
    // PLACE ORDER
    // =========================================

    public Order placeOrder(Order order) {

        order.setStatus("PENDING");

        order.setCreatedAt(
                LocalDateTime.now()
        );

        double total = 0;

        // LINK ORDER ITEMS
        for (OrderItem item : order.getItems()) {

            item.setOrder(order);

            total +=
                    item.getPrice()
                            * item.getQuantity();
        }

        order.setTotalPrice(total);

        return orderRepository.save(order);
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
                        new RuntimeException(
                                "Order not found"
                        )
                );
    }

    // =========================================
    // UPDATE ORDER STATUS ONLY
    // =========================================

    public Order updateOrder(
            Long id,
            Order updatedOrder
    ) {

        Order existingOrder =
                orderRepository.findById(id)

                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Order not found"
                                )
                        );

        // ONLY STATUS UPDATE
        existingOrder.setStatus(
                updatedOrder.getStatus()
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
    // DELETE ORDER BY ID
    // =========================================

    public void deleteOrder(Long id) {

        orderRepository.deleteById(id);
    }
}