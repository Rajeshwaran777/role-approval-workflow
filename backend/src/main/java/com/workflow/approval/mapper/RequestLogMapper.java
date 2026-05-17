package com.workflow.approval.mapper;

import com.workflow.approval.dto.RequestLogResponse;
import com.workflow.approval.entity.RequestLog;

public class RequestLogMapper {

    private RequestLogMapper() {
    }

    public static RequestLogResponse toResponse(RequestLog log) {
        return new RequestLogResponse(
                log.getId(),
                log.getRequest().getId(),
                log.getOldStatus().getDisplayName(),
                log.getNewStatus().getDisplayName(),
                UserMapper.toResponse(log.getChangedBy()),
                log.getRole().name(),
                log.getTimestamp()
        );
    }
}