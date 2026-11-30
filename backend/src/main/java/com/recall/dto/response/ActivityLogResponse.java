package com.recall.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class ActivityLogResponse {
    private Long id;
    private Long userId;
    private String username;
    private String action;
    private String details;
    private String ipAddress;
    private Instant createdAt;
}
