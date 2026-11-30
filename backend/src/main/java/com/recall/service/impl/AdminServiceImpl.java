package com.recall.service.impl;

import com.recall.common.exception.BadRequestException;
import com.recall.common.exception.ResourceNotFoundException;
import com.recall.dto.request.CreateUserRequest;
import com.recall.dto.response.ActivityLogResponse;
import com.recall.dto.response.AdminOverviewStatsResponse;
import com.recall.dto.response.UserContributionStats;
import com.recall.dto.response.UserResponse;
import com.recall.entity.UserActivityLogEntity;
import com.recall.entity.UserEntity;
import com.recall.repository.CategoryRepository;
import com.recall.repository.RecallEntryRepository;
import com.recall.repository.UserActivityLogRepository;
import com.recall.repository.UserRepository;
import com.recall.service.AdminService;
import com.recall.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final UserActivityLogRepository activityLogRepository;
    private final CategoryRepository categoryRepository;
    private final RecallEntryRepository entryRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthService authService;

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserResponse createUser(CreateUserRequest request, String adminUsername, String ipAddress) {
        String username = request.getUsername().trim();

        if (userRepository.existsByUsername(username)) {
            throw new BadRequestException("Username '" + username + "' is already taken.");
        }

        String email = request.getEmail() != null && !request.getEmail().isBlank()
                ? request.getEmail().trim()
                : username.toLowerCase() + "@recall.internal";

        if (userRepository.existsByEmail(email)) {
            email = username.toLowerCase() + "." + System.currentTimeMillis() + "@recall.internal";
        }

        String name = request.getName() != null && !request.getName().isBlank()
                ? request.getName().trim()
                : username;

        String role = request.getRole() != null && request.getRole().equalsIgnoreCase("ROLE_ADMIN")
                ? "ROLE_ADMIN"
                : "ROLE_USER";

        UserEntity newUser = UserEntity.builder()
                .username(username)
                .name(name)
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .status("ACTIVE")
                .provider("LOCAL")
                .createdBy(adminUsername)
                .build();

        UserEntity saved = userRepository.save(newUser);

        authService.logActivity(
                adminUsername,
                "CREATE_USER",
                "Created user '" + username + "' with role " + role,
                ipAddress
        );

        log.info("Admin {} created user {} with role {}", adminUsername, username, role);

        return mapToUserResponse(saved);
    }

    @Override
    @Transactional
    public void deleteUser(Long id, String adminUsername, String ipAddress) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        if ("Recall4224".equalsIgnoreCase(user.getUsername())) {
            throw new BadRequestException("Cannot delete primary system Administrator (Recall4224).");
        }

        if (adminUsername.equalsIgnoreCase(user.getUsername())) {
            throw new BadRequestException("Administrators cannot delete their own active account.");
        }

        userRepository.delete(user);

        authService.logActivity(
                adminUsername,
                "DELETE_USER",
                "Deleted user '" + user.getUsername() + "' (ID: " + id + ")",
                ipAddress
        );

        log.info("Admin {} deleted user {} (ID: {})", adminUsername, user.getUsername(), id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ActivityLogResponse> getActivityLogs() {
        return getActivityLogs(null);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ActivityLogResponse> getActivityLogs(String username) {
        List<UserActivityLogEntity> logs;
        if (username != null && !username.isBlank()) {
            logs = activityLogRepository.findTop50ByUsernameOrderByCreatedAtDesc(username.trim());
        } else {
            logs = activityLogRepository.findTop50ByOrderByCreatedAtDesc();
        }
        return logs.stream()
                .map(this::mapToActivityLogResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public AdminOverviewStatsResponse getOverviewStats() {
        long totalUsers = userRepository.count();
        long totalEntries = entryRepository.count();
        long totalCategories = categoryRepository.count();
        long totalActivityLogs = activityLogRepository.count();

        List<UserContributionStats> contributions = userRepository.findAll().stream()
                .map(u -> {
                    long userEntries = entryRepository.countByCreatedBy(u.getUsername());
                    long userCategories = categoryRepository.countByCreatedBy(u.getUsername());
                    return UserContributionStats.builder()
                            .userId(u.getId())
                            .username(u.getUsername())
                            .name(u.getName())
                            .role(u.getRole())
                            .status(u.getStatus())
                            .entriesCount(userEntries)
                            .categoriesCount(userCategories)
                            .lastLoginAt(u.getLastLoginAt())
                            .createdAt(u.getCreatedAt())
                            .build();
                })
                .collect(Collectors.toList());

        return AdminOverviewStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalEntries(totalEntries)
                .totalCategories(totalCategories)
                .totalActivityLogs(totalActivityLogs)
                .userContributions(contributions)
                .build();
    }

    private UserResponse mapToUserResponse(UserEntity user) {
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .status(user.getStatus())
                .createdBy(user.getCreatedBy())
                .lastLoginAt(user.getLastLoginAt())
                .createdAt(user.getCreatedAt())
                .build();
    }

    private ActivityLogResponse mapToActivityLogResponse(UserActivityLogEntity logEntry) {
        return ActivityLogResponse.builder()
                .id(logEntry.getId())
                .userId(logEntry.getUserId())
                .username(logEntry.getUsername())
                .action(logEntry.getAction())
                .details(logEntry.getDetails())
                .ipAddress(logEntry.getIpAddress())
                .createdAt(logEntry.getCreatedAt())
                .build();
    }
}
