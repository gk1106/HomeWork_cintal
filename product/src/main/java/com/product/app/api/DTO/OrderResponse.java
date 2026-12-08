package com.product.app.api.DTO;

public record OrderResponse(
    Long orderId,
    Long customerId,
   String Status
) {
    
}
