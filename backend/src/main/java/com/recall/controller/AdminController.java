package com.recall.controller;

import com.recall.dto.request.CreateUserRequest;
import com.recall.dto.response.ActivityLogResponse;
import com.recall.dto.response.ApiResponse;
import com.recall.dto.response.UserResponse;
import com.recall.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
@SecurityRequirement(name = "BearerAuth")
@Tag(name = "Admin Management", description = "Admin User Management & Activity Audit API")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/users")
    @Operation(summary = "List all registered users", description = "Admin only. Returns all system users and roles.")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        List<UserResponse> users = adminService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.success(users, "Users retrieved"));
    }

    @PostMapping("/users")
    @Operation(summary = "Create a new user", description = "Admin only. Creates a new user with designated role.")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(
            @Valid @RequestBody CreateUserRequest request,
            Authentication authentication,
            HttpServletRequest servletRequest) {
        String adminUsername = authentication != null ? authentication.getName() : "Recall4224";
        String ip = extractClientIp(servletRequest);
        UserResponse created = adminService.createUser(request, adminUsername, ip);
        return ResponseEntity.ok(ApiResponse.success(created, "User created successfully"));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Delete user by ID", description = "Admin only. Removes user account.")
    public ResponseEntity<ApiResponse<Void>> deleteUser(
            @PathVariable Long id,
            Authentication authentication,
            HttpServletRequest servletRequest) {
        String adminUsername = authentication != null ? authentication.getName() : "Recall4224";
        String ip = extractClientIp(servletRequest);
        adminService.deleteUser(id, adminUsername, ip);
        return ResponseEntity.ok(ApiResponse.success(null, "User deleted successfully"));
    }

    @GetMapping("/overview-stats")
    @Operation(summary = "Get admin system overview stats", description = "Admin only. Returns high-level metrics and per-user contribution stats.")
    public ResponseEntity<ApiResponse<com.recall.dto.response.AdminOverviewStatsResponse>> getOverviewStats() {
        com.recall.dto.response.AdminOverviewStatsResponse stats = adminService.getOverviewStats();
        return ResponseEntity.ok(ApiResponse.success(stats, "Overview stats retrieved successfully"));
    }

    @GetMapping("/activity-logs")
    @Operation(summary = "Get user activity audit trail", description = "Admin only. Returns recent user actions, optionally filtered by username.")
    public ResponseEntity<ApiResponse<List<ActivityLogResponse>>> getActivityLogs(
            @RequestParam(required = false) String username) {
        List<ActivityLogResponse> logs = adminService.getActivityLogs(username);
        return ResponseEntity.ok(ApiResponse.success(logs, "Activity logs retrieved"));
    }

    private String extractClientIp(HttpServletRequest request) {
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
