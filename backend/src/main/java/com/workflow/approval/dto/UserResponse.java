package com.workflow.approval.dto;

public record UserResponse(
        Long id,
        String name,
        String email,
        String role
) {
}