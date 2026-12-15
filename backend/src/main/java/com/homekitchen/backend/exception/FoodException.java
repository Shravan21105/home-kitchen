package com.homekitchen.backend.exception;

import org.springframework.http.HttpStatus;

public class FoodException extends RuntimeException {

    private final HttpStatus status;

    public FoodException(String message) {
        this(message, HttpStatus.BAD_REQUEST);
    }

    public FoodException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}