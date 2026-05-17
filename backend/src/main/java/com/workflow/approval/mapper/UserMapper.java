package com.workflow.approval.mapper;

import com.workflow.approval.dto.UserResponse;
import com.workflow.approval.entity.UserAccount;

public class UserMapper {

    private UserMapper() {
    }

    public static UserResponse toResponse(UserAccount user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name()
        );
    }
}