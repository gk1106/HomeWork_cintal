package com.product.app.api.Entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "orders",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_order_customer_idempotency",
            columnNames = {
                "customer_id",
                "idempotency_key"
            }
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
public class Order {
    
}
