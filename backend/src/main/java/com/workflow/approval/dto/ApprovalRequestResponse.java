package com.workflow.approval.dto;

import java.time.LocalDateTime;

public record ApprovalRequestResponse(
        Long id,
        String title,
        String description,
        String category,
        String priority,
        String status,
        UserResponse createdBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}