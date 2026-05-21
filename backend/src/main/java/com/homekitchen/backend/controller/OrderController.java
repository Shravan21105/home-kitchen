package com.homekitchen.backend.controller;

import com.homekitchen.backend.model.Order;

import com.homekitchen.backend.service.InvoiceService;
import com.homekitchen.backend.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.core.io.InputStreamResource;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")

@RestController
@RequestMapping("/orders")

public class OrderController {

    private final OrderService orderService;

    private final InvoiceService invoiceService;

    // =========================================
    // CONSTRUCTOR
    // =========================================

    public OrderController(

            OrderService orderService,
            InvoiceService invoiceService

    ) {

        this.orderService = orderService;

        this.invoiceService = invoiceService;
    }

    // =========================================
    // SSE STREAM
    // =========================================

    @GetMapping(
            value = "/stream",
            produces = MediaType.TEXT_EVENT_STREAM_VALUE
    )

    public SseEmitter streamOrders() {

        return orderService.createEmitter();
    }

    // =========================================
    // PLACE ORDER
    // =========================================

    @PostMapping

    public Order placeOrder(

            @Valid @RequestBody Order order

    ) {

        return orderService.placeOrder(order);
    }

    // =========================================
    // GET ALL ORDERS
    // =========================================

    @GetMapping

    public List<Order> getAllOrders() {

        return orderService.getAllOrders();
    }

    // =========================================
    // GET ORDER BY ID
    // =========================================

    @GetMapping("/{id}")

    public Order getOrderById(

            @PathVariable Long id

    ) {

        return orderService.getOrderById(id);
    }

    // =========================================
    // DOWNLOAD PDF INVOICE
    // =========================================

    @GetMapping(
            value = "/{id}/invoice",
            produces = MediaType.APPLICATION_PDF_VALUE
    )

    public ResponseEntity<InputStreamResource>
    downloadInvoice(

            @PathVariable Long id

    ) {

        Order order =
                orderService.getOrderById(id);

        InputStreamResource file =
                new InputStreamResource(

                        invoiceService.generateInvoice(
                                order
                        )
                );

        return ResponseEntity.ok()

                .header(
                        HttpHeaders.CONTENT_DISPOSITION,

                        "attachment; filename=invoice_"
                                + id
                                + ".pdf"
                )

                .contentType(
                        MediaType.APPLICATION_PDF
                )

                .body(file);
    }

    // =========================================
    // UPDATE ORDER STATUS
    // =========================================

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

    // =========================================
    // DELETE ALL ORDERS
    // =========================================

    @DeleteMapping

    public String deleteAllOrders() {

        orderService.deleteAllOrders();

        return "All orders deleted successfully";
    }

    // =========================================
    // DELETE ORDER BY ID
    // =========================================

    @DeleteMapping("/{id}")

    public String deleteOrder(

            @PathVariable Long id

    ) {

        orderService.deleteOrder(id);

        return "Order deleted successfully";
    }
}