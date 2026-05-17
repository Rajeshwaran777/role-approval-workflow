package com.workflow.approval.dto;

public record LoginResponse(
        String token,
        UserResponse user
) {
}