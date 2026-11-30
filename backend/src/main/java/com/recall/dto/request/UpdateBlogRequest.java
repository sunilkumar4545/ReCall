package com.recall.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateBlogRequest {
    private String title;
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
}
