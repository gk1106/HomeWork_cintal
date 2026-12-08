package com.product.app.api.ExceptionHandler;

import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler  {
     @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<?> handleDataIntegrity(
            DataIntegrityViolationException ex) {

        Throwable cause = ex;

        while (cause != null) {

            if (cause instanceof
                    org.hibernate.exception
                    .ConstraintViolationException violation
                && "uk_order_customer_idempotency"
                    .equals(violation.getConstraintName())) {

                return ResponseEntity.status(409)
                    .body(Map.of(
                        "message", "Order already exists"
                    ));
            }

            cause = cause.getCause();
        }

        return ResponseEntity.status(500)
                .body(Map.of(
                    "message", "Unable to save order"
                ));
    }
    
}
