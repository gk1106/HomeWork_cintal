package com.product.app.api.Repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.product.app.api.Entity.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {

    boolean existsByCustomerIdAndIdempotencyKey(
        Long customerId,
        String idempotencyKey
    );
    
}
