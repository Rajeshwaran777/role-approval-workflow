package com.workflow.approval.repository;

import com.workflow.approval.entity.RequestLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RequestLogRepository extends JpaRepository<RequestLog, Long> {

    List<RequestLog> findByRequestIdOrderByTimestampAsc(Long requestId);
}