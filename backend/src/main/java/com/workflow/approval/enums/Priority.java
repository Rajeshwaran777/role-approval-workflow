package com.workflow.approval.enums;

public enum Priority {
    LOW("Low"),
    MEDIUM("Medium"),
    HIGH("High"),
    URGENT("Urgent");

    private final String displayName;

    Priority(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static Priority from(String value) {
        if (value == null || value.isBlank()) {
            return MEDIUM;
        }

        String normalized = value.trim().replace(" ", "_").replace("-", "_").toUpperCase();

        for (Priority priority : Priority.values()) {
            if (priority.name().equalsIgnoreCase(normalized)
                    || priority.displayName.equalsIgnoreCase(value.trim())) {
                return priority;
            }
        }

        throw new IllegalArgumentException("Invalid priority: " + value);
    }
}