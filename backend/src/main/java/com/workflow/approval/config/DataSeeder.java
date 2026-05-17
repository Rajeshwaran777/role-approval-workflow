package com.workflow.approval.config;

import com.workflow.approval.entity.UserAccount;
import com.workflow.approval.enums.UserRole;
import com.workflow.approval.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner seedUsers(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            if (userRepository.count() > 0) {
                return;
            }

            UserAccount user = new UserAccount(
                    "Normal User",
                    "user@example.com",
                    passwordEncoder.encode("123456"),
                    UserRole.USER
            );

            UserAccount manager = new UserAccount(
                    "Manager",
                    "manager@example.com",
                    passwordEncoder.encode("123456"),
                    UserRole.MANAGER
            );

            UserAccount admin = new UserAccount(
                    "Admin",
                    "admin@example.com",
                    passwordEncoder.encode("123456"),
                    UserRole.ADMIN
            );

            userRepository.save(user);
            userRepository.save(manager);
            userRepository.save(admin);

            System.out.println("Seed users created successfully.");
        };
    }
}