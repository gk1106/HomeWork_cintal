package com.product.app.api.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.product.app.api.DTO.OrderRequest;
import com.product.app.api.DTO.OrderResponse;
import com.product.app.api.service.OrderService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;

@RestController 
@Validated 
@RequiredArgsConstructor 
@CrossOrigin (origins = "http://localhost:5173")
@RequestMapping("/orders")
public class OrderController {
     private final OrderService orderService;
     
    @GetMapping
 public ResponseEntity<List<OrderResponse>> getOrders() {

    return ResponseEntity.ok(
        orderService.getOrders()
    );
}
@PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @RequestHeader("Idempotency-Key")
            @NotBlank @Size(max = 100) String key,

            @Valid @RequestBody OrderRequest request) {

        OrderResponse response =
                orderService.createOrder(request, key);

        return ResponseEntity
                .created(URI.create("/orders/" + response.orderId()))
                .body(response);
    }

    
}
