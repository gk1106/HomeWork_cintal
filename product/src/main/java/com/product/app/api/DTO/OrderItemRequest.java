package com.product.app.api.DTO;

import jakarta.validation.constraints.NotNull;

public record OrderItemRequest(
    @NotNull Long productId,
    @NotNull Integer quantity   
) {
    
}
