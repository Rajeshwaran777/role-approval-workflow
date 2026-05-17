package com.workflow.approval.dto;

import java.time.LocalDateTime;

public record RequestLogResponse(
        Long id,
        Long requestId,
        String oldStatus,
        String newStatus,
        UserResponse changedBy,
        String role,
        LocalDateTime timestamp
) {
}