package com.recall.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String username;
    private String name;
    private String email;
    private String role;
    private String status;
    private String createdBy;
    private Instant lastLoginAt;
    private Instant createdAt;
}
