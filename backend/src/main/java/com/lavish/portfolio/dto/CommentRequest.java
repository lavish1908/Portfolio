package com.lavish.portfolio.dto;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CommentRequest {

    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 80, message = "Name must be 2-80 characters")
    private String name;

    @NotBlank(message = "Message is required")
    @Size(min = 2, max = 500, message = "Message must be 2-500 characters")
    private String message;

    /**
     * Honeypot field — rendered as hidden input in frontend.
     * Bots fill it automatically. Humans never see or fill it.
     * If non-empty, request is silently dropped.
     */
    private String honeypot;
}
