package com.workflow.approval.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateApprovalRequestRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 180, message = "Title should be less than 180 characters")
        String title,

        @NotBlank(message = "Description is required")
        String description,

        @NotBlank(message = "Category is required")
        String category,

        String priority
) {
}