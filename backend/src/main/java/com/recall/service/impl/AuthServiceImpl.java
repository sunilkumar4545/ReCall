package com.recall.service.impl;

import com.recall.common.exception.BadRequestException;
import com.recall.common.exception.ResourceNotFoundException;
import com.recall.config.JwtTokenProvider;
import com.recall.dto.request.LoginRequest;
import com.recall.dto.response.AuthResponse;
import com.recall.dto.response.UserResponse;
import com.recall.entity.UserActivityLogEntity;
import com.recall.entity.UserEntity;
import com.recall.repository.UserActivityLogRepository;
import com.recall.repository.UserRepository;
import com.recall.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final UserActivityLogRepository activityLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress) {
        String username = request.getUsername().trim();

        UserEntity user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new BadRequestException("Invalid username or password."));

        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new BadRequestException("Account is inactive or disabled. Contact administrator.");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            log.warn("Failed login attempt for username: {} from IP: {}", username, ipAddress);
            logActivity(username, "FAILED_LOGIN", "Invalid password attempt", ipAddress);
            throw new BadRequestException("Invalid username or password.");
        }

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        String token = tokenProvider.createToken(user.getUsername(), user.getRole(), user.getName());

        logActivity(user.getUsername(), "LOGIN", "Successful authentication", ipAddress);
        log.info("User {} successfully authenticated with role {}", user.getUsername(), user.getRole());

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .username(user.getUsername())
                .name(user.getName())
                .role(user.getRole())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String username) {
        UserEntity user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));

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

    @Override
    @Transactional
    public void logActivity(String username, String action, String details, String ipAddress) {
        try {
            Long userId = userRepository.findByUsernameIgnoreCase(username).map(UserEntity::getId).orElse(null);
            UserActivityLogEntity logEntry = UserActivityLogEntity.builder()
                    .userId(userId)
                    .username(username != null ? username : "ANONYMOUS")
                    .action(action)
                    .details(details)
                    .ipAddress(ipAddress)
                    .build();
            activityLogRepository.save(logEntry);
        } catch (Exception e) {
            log.warn("Failed to persist user activity log: {}", e.getMessage());
        }
    }
}
