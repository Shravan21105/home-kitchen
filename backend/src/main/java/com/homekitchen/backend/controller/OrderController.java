package com.homekitchen.backend.controller;

import com.homekitchen.backend.model.Order;
import com.homekitchen.backend.service.OrderService;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(
            OrderService orderService
    ) {

        this.orderService = orderService;
    }

    // =========================================
    // CUSTOMER APIs
    // =========================================

    // PLACE ORDER
    @PostMapping
    public Order placeOrder(
            @RequestBody Order order
    ) {

        return orderService.placeOrder(order);
    }

    // GET ALL ORDERS
    @GetMapping
    public List<Order> getAllOrders() {

        return orderService.getAllOrders();
    }

    // GET ORDER BY ID
    @GetMapping("/{id}")
    public Order getOrderById(
            @PathVariable Long id
    ) {

        return orderService.getOrderById(id);
    }

    // =========================================
    // ADMIN APIs (JWT PROTECTED)
    // =========================================

    // UPDATE ORDER STATUS
    @PreAuthorize("isAuthenticated()")
    @PutMapping("/{id}")
    public Order updateOrder(
            @PathVariable Long id,
            @RequestBody Order updatedOrder
    ) {

        return orderService.updateOrder(
                id,
                updatedOrder
        );
    }

    // DELETE ALL ORDERS
    @PreAuthorize("isAuthenticated()")
    @DeleteMapping
    public String deleteAllOrders() {

        orderService.deleteAllOrders();

        return "All orders deleted successfully";
    }

    // DELETE ORDER BY ID
    @PreAuthorize("isAuthenticated()")
    @DeleteMapping("/{id}")
    public String deleteOrder(
            @PathVariable Long id
    ) {

        orderService.deleteOrder(id);

        return "Order deleted successfully";
    }
}