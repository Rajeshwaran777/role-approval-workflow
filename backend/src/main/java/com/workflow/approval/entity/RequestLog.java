package com.workflow.approval.entity;

import com.workflow.approval.enums.RequestStatus;
import com.workflow.approval.enums.UserRole;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "request_logs")
public class RequestLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id", nullable = false)
    private ApprovalRequest request;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private RequestStatus oldStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private RequestStatus newStatus;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "changed_by", nullable = false)
    private UserAccount changedBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private UserRole role;

    @Column(name = "changed_at", nullable = false)
    private LocalDateTime timestamp;

    public RequestLog() {
    }

    public RequestLog(
            ApprovalRequest request,
            RequestStatus oldStatus,
            RequestStatus newStatus,
            UserAccount changedBy,
            UserRole role
    ) {
        this.request = request;
        this.oldStatus = oldStatus;
        this.newStatus = newStatus;
        this.changedBy = changedBy;
        this.role = role;
    }

    @PrePersist
    public void onCreate() {
        this.timestamp = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public ApprovalRequest getRequest() {
        return request;
    }

    public RequestLog setRequest(ApprovalRequest request) {
        this.request = request;
        return this;
    }

    public RequestStatus getOldStatus() {
        return oldStatus;
    }

    public RequestLog setOldStatus(RequestStatus oldStatus) {
        this.oldStatus = oldStatus;
        return this;
    }

    public RequestStatus getNewStatus() {
        return newStatus;
    }

    public RequestLog setNewStatus(RequestStatus newStatus) {
        this.newStatus = newStatus;
        return this;
    }

    public UserAccount getChangedBy() {
        return changedBy;
    }

    public RequestLog setChangedBy(UserAccount changedBy) {
        this.changedBy = changedBy;
        return this;
    }

    public UserRole getRole() {
        return role;
    }

    public RequestLog setRole(UserRole role) {
        this.role = role;
        return this;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public RequestLog setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
        return this;
    }
}