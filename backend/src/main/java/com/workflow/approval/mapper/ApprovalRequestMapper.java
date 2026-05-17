package com.workflow.approval.mapper;

import com.workflow.approval.dto.ApprovalRequestResponse;
import com.workflow.approval.entity.ApprovalRequest;

public class ApprovalRequestMapper {

    private ApprovalRequestMapper() {
    }

    public static ApprovalRequestResponse toResponse(ApprovalRequest request) {
        return new ApprovalRequestResponse(
                request.getId(),
                request.getTitle(),
                request.getDescription(),
                request.getCategory(),
                request.getPriority().getDisplayName(),
                request.getStatus().getDisplayName(),
                UserMapper.toResponse(request.getCreatedBy()),
                request.getCreatedAt(),
                request.getUpdatedAt()
        );
    }
}