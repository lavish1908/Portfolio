package com.lavish.portfolio.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ApiResponse {
    private boolean success;
    private String message;

    public static ApiResponse ok(String msg) {
        return new ApiResponse(true, msg);
    }

    public static ApiResponse error(String msg) {
        return new ApiResponse(false, msg);
    }
}
