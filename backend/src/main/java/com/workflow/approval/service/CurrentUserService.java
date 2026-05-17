package com.workflow.approval.service;

import com.workflow.approval.entity.UserAccount;
import com.workflow.approval.exception.ApiException;
import com.workflow.approval.repository.UserRepository;
import com.workflow.approval.security.CustomUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    private final UserRepository userRepository;

    public CurrentUserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserAccount getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw ApiException.unauthorized("User is not authenticated");
        }

        Object principal = authentication.getPrincipal();

        if (!(principal instanceof CustomUserDetails customUserDetails)) {
            throw ApiException.unauthorized("Invalid authentication");
        }

        Long userId = customUserDetails.getUser().getId();

        return userRepository.findById(userId)
                .orElseThrow(() -> ApiException.unauthorized("Authenticated user not found"));
    }
}