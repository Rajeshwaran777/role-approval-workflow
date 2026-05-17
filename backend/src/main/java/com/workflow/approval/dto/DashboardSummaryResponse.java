package com.workflow.approval.dto;

public record DashboardSummaryResponse(
        long total,
        long submitted,
        long approved,
        long rejected,
        long needsClarification,
        long closed,
        long reopened
) {
}