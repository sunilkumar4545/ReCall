package com.recall.service;

import com.recall.dto.request.CreateUserRequest;
import com.recall.dto.response.ActivityLogResponse;
import com.recall.dto.response.AdminOverviewStatsResponse;
import com.recall.dto.response.UserResponse;

import java.util.List;

public interface AdminService {
    List<UserResponse> getAllUsers();
    UserResponse createUser(CreateUserRequest request, String adminUsername, String ipAddress);
    void deleteUser(Long id, String adminUsername, String ipAddress);
    List<ActivityLogResponse> getActivityLogs();
    List<ActivityLogResponse> getActivityLogs(String username);
    AdminOverviewStatsResponse getOverviewStats();
}
