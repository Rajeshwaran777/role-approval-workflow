package com.workflow.approval.controller;

import com.workflow.approval.dto.*;
import com.workflow.approval.service.ApprovalRequestService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class ApprovalRequestController {

    private final ApprovalRequestService requestService;

    public ApprovalRequestController(ApprovalRequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping("/requests")
    public ApprovalRequestResponse createRequest(
            @Valid @RequestBody CreateApprovalRequestRequest request
    ) {
        return requestService.createRequest(request);
    }

    @GetMapping("/requests")
    public PageResponse<ApprovalRequestResponse> getAllRequests(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to,

            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return requestService.getAllRequests(status, category, from, to, page, size);
    }

    @GetMapping("/my-requests")
    public PageResponse<ApprovalRequestResponse> getMyRequests(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate from,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate to,

            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return requestService.getMyRequests(status, category, from, to, page, size);
    }

    @GetMapping("/requests/{id}")
    public ApprovalRequestResponse getRequestById(@PathVariable Long id) {
        return requestService.getRequestById(id);
    }

    @PatchMapping("/requests/{id}/status")
    public ApprovalRequestResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request
    ) {
        return requestService.updateStatus(id, request);
    }

    @GetMapping("/requests/{id}/logs")
    public List<RequestLogResponse> getRequestLogs(@PathVariable Long id) {
        return requestService.getRequestLogs(id);
    }

    @GetMapping("/dashboard/summary")
    public DashboardSummaryResponse getDashboardSummary() {
        return requestService.getDashboardSummary();
    }
}