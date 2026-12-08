package com.product.app.api.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.product.app.api.DTO.OrderItemRequest;
import com.product.app.api.DTO.OrderRequest;
import com.product.app.api.DTO.OrderResponse;
import com.product.app.api.Entity.Order;
import com.product.app.api.Entity.OrderItem;
import com.product.app.api.ExceptionHandler.DuplicateOrderException;
import com.product.app.api.Repo.OrderRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor 
public class OrderService  {

     private final OrderRepository orderRepository;

         @Transactional
    public OrderResponse createOrder(
            OrderRequest request, String key) {

        if (orderRepository
                .existsByCustomerIdAndIdempotencyKey(
                    request.customerId(), key)) {

            throw new DuplicateOrderException();
        }

        Order order = new Order();

        order.setCustomerId(request.customerId());
        order.setIdempotencyKey(key);
        order.setStatus("CREATED");

        for (OrderItemRequest item : request.items()) {

            order.addItem(new OrderItem(
                item.productId(),
                item.quantity()
            ));
        }

        Order savedOrder =
                orderRepository.saveAndFlush(order);

        return toResponse(savedOrder);
    }

    @Transactional
    public List<OrderResponse> getOrders() {

        return orderRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();

         
    }
    private OrderResponse toResponse(Order order) {

        return new OrderResponse(
            order.getId(),
            order.getCustomerId(),
            order.getStatus()
        );

    }
    
}
