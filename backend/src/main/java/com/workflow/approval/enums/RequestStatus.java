package com.workflow.approval.enums;

public enum RequestStatus {
    SUBMITTED("Submitted"),
    APPROVED("Approved"),
    REJECTED("Rejected"),
    NEEDS_CLARIFICATION("Needs Clarification"),
    CLOSED("Closed"),
    REOPENED("Reopened");

    private final String displayName;

    RequestStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static RequestStatus from(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Status is required");
        }

        String normalized = value.trim().replace(" ", "_").replace("-", "_").toUpperCase();

        for (RequestStatus status : RequestStatus.values()) {
            if (status.name().equalsIgnoreCase(normalized)
                    || status.displayName.equalsIgnoreCase(value.trim())) {
                return status;
            }
        }

        throw new IllegalArgumentException("Invalid status: " + value);
    }
}