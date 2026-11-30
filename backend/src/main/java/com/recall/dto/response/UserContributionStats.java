package com.recall.dto.response;

import lombok.*;

import java.time.Instant;

/**
 * UserContributionStats
 * 
 * Aggregated statistics for a specific user's contributions and activity.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserContributionStats {
    private Long userId;
    private String username;
    private String name;
    private String role;
    private String status;
    private long entriesCount;
    private long categoriesCount;
    private Instant lastLoginAt;
    private Instant createdAt;
}
