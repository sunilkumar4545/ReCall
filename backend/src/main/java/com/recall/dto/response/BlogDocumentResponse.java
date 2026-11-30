package com.recall.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BlogDocumentResponse {
    private Long id;
    private String title;
    private String slug;
    private String summary;
    private String author;
    private String coverImageUrl;
    private String icon;
    private String theme;
    private String category;
    private String tags;
    private Boolean isFavorite;
    private Boolean isArchived;
    private Integer wordCount;
    private String readTime;
    private String content;
    private String contentKey;
    private Long contentSizeBytes;
    private Long compressedSizeBytes;
    private Double savingsPercentage;
    private Integer revision;
    private Instant createdAt;
    private Instant updatedAt;
}
