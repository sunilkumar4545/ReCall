package com.recall.dto.response;

import lombok.*;

import java.util.List;

/**
 * AdminOverviewStatsResponse
 * 
 * System-wide overview and contribution analytics for the Admin Control Panel.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminOverviewStatsResponse {
    private long totalUsers;
    private long totalEntries;
    private long totalCategories;
    private long totalActivityLogs;
    private List<UserContributionStats> userContributions;
}
