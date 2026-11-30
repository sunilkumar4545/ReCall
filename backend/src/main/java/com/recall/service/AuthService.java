package com.recall.service;

import com.recall.dto.request.LoginRequest;
import com.recall.dto.response.AuthResponse;
import com.recall.dto.response.UserResponse;

public interface AuthService {
    AuthResponse login(LoginRequest request, String ipAddress);
    UserResponse getCurrentUser(String username);
    void logActivity(String username, String action, String details, String ipAddress);
}
