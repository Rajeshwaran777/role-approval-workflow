package com.workflow.approval.service;

import com.workflow.approval.dto.*;
import com.workflow.approval.entity.*;
import com.workflow.approval.enums.*;
import com.workflow.approval.exception.ApiException;
import com.workflow.approval.mapper.ApprovalRequestMapper;
import com.workflow.approval.mapper.RequestLogMapper;
import com.workflow.approval.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class ApprovalRequestService {

    private static final Map<RequestStatus, Map<RequestStatus, UserRole>> ALLOWED_TRANSITIONS =
            Map.of(
                    RequestStatus.SUBMITTED,
                    Map.of(
                            RequestStatus.APPROVED, UserRole.MANAGER,
                            RequestStatus.REJECTED, UserRole.MANAGER,
                            RequestStatus.NEEDS_CLARIFICATION, UserRole.MANAGER
                    ),

                    RequestStatus.NEEDS_CLARIFICATION,
                    Map.of(
                            RequestStatus.SUBMITTED, UserRole.USER
                    ),

                    RequestStatus.APPROVED,
                    Map.of(
                            RequestStatus.CLOSED, UserRole.ADMIN
                    ),

                    RequestStatus.CLOSED,
                    Map.of(
                            RequestStatus.REOPENED, UserRole.ADMIN
                    )
            );

    private final ApprovalRequestRepository requestRepository;
    private final RequestLogRepository logRepository;
    private final CurrentUserService currentUserService;

    public ApprovalRequestService(
            ApprovalRequestRepository requestRepository,
            RequestLogRepository logRepository,
            CurrentUserService currentUserService
    ) {
        this.requestRepository = requestRepository;
        this.logRepository = logRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public ApprovalRequestResponse createRequest(CreateApprovalRequestRequest dto) {
        UserAccount currentUser = currentUserService.getCurrentUser();

        if (currentUser.getRole() != UserRole.USER) {
            throw ApiException.forbidden("Only User role can create requests");
        }

        Priority priority;

        try {
            priority = Priority.from(dto.priority());
        } catch (IllegalArgumentException ex) {
            throw ApiException.badRequest(ex.getMessage());
        }

        ApprovalRequest request = new ApprovalRequest()
                .setTitle(dto.title().trim())
                .setDescription(dto.description().trim())
                .setCategory(dto.category().trim())
                .setPriority(priority)
                .setStatus(RequestStatus.SUBMITTED)
                .setCreatedBy(currentUser);

        ApprovalRequest saved = requestRepository.save(request);

        return ApprovalRequestMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<ApprovalRequestResponse> getAllRequests(
            String status,
            String category,
            LocalDate from,
            LocalDate to,
            int page,
            int size
    ) {
        UserAccount currentUser = currentUserService.getCurrentUser();

        if (currentUser.getRole() == UserRole.USER) {
            throw ApiException.forbidden("Users should use /api/my-requests");
        }

        Pageable pageable = buildPageable(page, size);
        Specification<ApprovalRequest> spec = buildVisibleSpecification(
                currentUser,
                status,
                category,
                from,
                to
        );

        Page<ApprovalRequest> result = requestRepository.findAll(spec, pageable);

        return toPageResponse(result);
    }

    @Transactional(readOnly = true)
    public PageResponse<ApprovalRequestResponse> getMyRequests(
            String status,
            String category,
            LocalDate from,
            LocalDate to,
            int page,
            int size
    ) {
        UserAccount currentUser = currentUserService.getCurrentUser();

        if (currentUser.getRole() != UserRole.USER) {
            throw ApiException.forbidden("Only users can access my requests");
        }

        Pageable pageable = buildPageable(page, size);
        Specification<ApprovalRequest> spec = buildVisibleSpecification(
                currentUser,
                status,
                category,
                from,
                to
        );

        Page<ApprovalRequest> result = requestRepository.findAll(spec, pageable);

        return toPageResponse(result);
    }

    @Transactional(readOnly = true)
    public ApprovalRequestResponse getRequestById(Long id) {
        UserAccount currentUser = currentUserService.getCurrentUser();

        ApprovalRequest request = findRequest(id);

        validateCanView(currentUser, request);

        return ApprovalRequestMapper.toResponse(request);
    }

    @Transactional
    public ApprovalRequestResponse updateStatus(Long requestId, StatusUpdateRequest dto) {
        UserAccount currentUser = currentUserService.getCurrentUser();

        ApprovalRequest request = findRequest(requestId);

        RequestStatus oldStatus = request.getStatus();
        RequestStatus newStatus;

        try {
            newStatus = RequestStatus.from(dto.status());
        } catch (IllegalArgumentException ex) {
            throw ApiException.badRequest(ex.getMessage());
        }

        if (oldStatus == newStatus) {
            throw ApiException.badRequest("Request already has status: " + oldStatus.getDisplayName());
        }

        Map<RequestStatus, UserRole> nextTransitions =
                ALLOWED_TRANSITIONS.getOrDefault(oldStatus, Map.of());

        UserRole requiredRole = nextTransitions.get(newStatus);

        if (requiredRole == null) {
            throw ApiException.badRequest(
                    "Invalid transition from "
                            + oldStatus.getDisplayName()
                            + " to "
                            + newStatus.getDisplayName()
            );
        }

        if (currentUser.getRole() != requiredRole) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "Only " + requiredRole.getDisplayName()
                            + " can change status from "
                            + oldStatus.getDisplayName()
                            + " to "
                            + newStatus.getDisplayName()
            );
        }

        if (currentUser.getRole() == UserRole.USER
                && !request.getCreatedBy().getId().equals(currentUser.getId())) {
            throw ApiException.forbidden("Users can only resubmit their own requests");
        }

        request.setStatus(newStatus);
        request.setUpdatedAt(java.time.LocalDateTime.now());

        RequestLog log = new RequestLog(
                request,
                oldStatus,
                newStatus,
                currentUser,
                currentUser.getRole()
        );

        logRepository.save(log);

        ApprovalRequest saved = requestRepository.save(request);

        return ApprovalRequestMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<RequestLogResponse> getRequestLogs(Long requestId) {
        UserAccount currentUser = currentUserService.getCurrentUser();

        ApprovalRequest request = findRequest(requestId);

        validateCanView(currentUser, request);

        return logRepository.findByRequestIdOrderByTimestampAsc(requestId)
                .stream()
                .map(RequestLogMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary() {
        UserAccount currentUser = currentUserService.getCurrentUser();

        Specification<ApprovalRequest> baseSpec =
                buildVisibleSpecification(currentUser, null, null, null, null);

        long total = requestRepository.count(baseSpec);
        long submitted = requestRepository.count(baseSpec.and(hasStatus(RequestStatus.SUBMITTED)));
        long approved = requestRepository.count(baseSpec.and(hasStatus(RequestStatus.APPROVED)));
        long rejected = requestRepository.count(baseSpec.and(hasStatus(RequestStatus.REJECTED)));
        long needsClarification = requestRepository.count(baseSpec.and(hasStatus(RequestStatus.NEEDS_CLARIFICATION)));
        long closed = requestRepository.count(baseSpec.and(hasStatus(RequestStatus.CLOSED)));
        long reopened = requestRepository.count(baseSpec.and(hasStatus(RequestStatus.REOPENED)));

        return new DashboardSummaryResponse(
                total,
                submitted,
                approved,
                rejected,
                needsClarification,
                closed,
                reopened
        );
    }

    private ApprovalRequest findRequest(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Request not found"));
    }

    private void validateCanView(UserAccount currentUser, ApprovalRequest request) {
        if (currentUser.getRole() == UserRole.USER
                && !request.getCreatedBy().getId().equals(currentUser.getId())) {
            throw ApiException.forbidden("You cannot view this request");
        }
    }

    private Pageable buildPageable(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);

        return PageRequest.of(
                safePage,
                safeSize,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );
    }

    private PageResponse<ApprovalRequestResponse> toPageResponse(Page<ApprovalRequest> page) {
        List<ApprovalRequestResponse> content = page.getContent()
                .stream()
                .map(ApprovalRequestMapper::toResponse)
                .toList();

        return new PageResponse<>(
                content,
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isLast()
        );
    }

    private Specification<ApprovalRequest> buildVisibleSpecification(
            UserAccount user,
            String status,
            String category,
            LocalDate from,
            LocalDate to
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (user.getRole() == UserRole.USER) {
                predicates.add(cb.equal(root.get("createdBy").get("id"), user.getId()));
            }

            if (status != null && !status.isBlank()) {
                RequestStatus parsedStatus = RequestStatus.from(status);
                predicates.add(cb.equal(root.get("status"), parsedStatus));
            }

            if (category != null && !category.isBlank()) {
                predicates.add(
                        cb.like(
                                cb.lower(root.get("category")),
                                "%" + category.trim().toLowerCase() + "%"
                        )
                );
            }

            if (from != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), from.atStartOfDay()));
            }

            if (to != null) {
                predicates.add(cb.lessThan(root.get("createdAt"), to.plusDays(1).atStartOfDay()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Specification<ApprovalRequest> hasStatus(RequestStatus status) {
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }
}