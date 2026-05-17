package com.workflow.approval.enums;

public enum UserRole {
    USER("User"),
    MANAGER("Manager"),
    ADMIN("Admin");

    private final String displayName;

    UserRole(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}