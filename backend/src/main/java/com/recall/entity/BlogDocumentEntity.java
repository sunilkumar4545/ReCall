package com.recall.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

/**
 * BlogDocumentEntity
 * 
 * Represents a Notion-style, free-flowing block document in ReCall.
 * Document content blocks are compressed using GZIP and stored in S3/Backblaze B2,
 * while metadata and search indices are stored in Neon PostgreSQL.
 */
@Entity
@Table(name = "blog_documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BlogDocumentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    @Builder.Default
    private String title = "Untitled";

    @Column(nullable = false)
    private String slug;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "author", length = 100, nullable = false)
    @Builder.Default
    private String author = "Recall4224";

    @Column(name = "cover_image_url", length = 1000)
    private String coverImageUrl;

    @Column(length = 50)
    @Builder.Default
    private String icon = "📝";

    @Column(length = 50)
    @Builder.Default
    private String theme = "dark";

    @Column(length = 100)
    @Builder.Default
    private String category = "General";

    @Column(length = 500)
    @Builder.Default
    private String tags = "";

    @Column(name = "is_favorite")
    @Builder.Default
    private Boolean isFavorite = false;

    @Column(name = "is_archived")
    @Builder.Default
    private Boolean isArchived = false;

    @Column(name = "word_count")
    @Builder.Default
    private Integer wordCount = 0;

    @Column(name = "read_time", length = 50)
    @Builder.Default
    private String readTime = "1 min read";

    // Claim-Check reference properties
    @Column(name = "content_key", length = 500)
    private String contentKey;

    @Column(name = "content_url", length = 1000)
    private String contentUrl;

    @Column(name = "compression_type", length = 50)
    @Builder.Default
    private String compressionType = "GZIP";

    @Column(name = "content_size_bytes")
    @Builder.Default
    private Long contentSizeBytes = 0L;

    @Column(name = "compressed_size_bytes")
    @Builder.Default
    private Long compressedSizeBytes = 0L;

    @Column(name = "compressed_data")
    private byte[] compressedData;

    @Column
    @Builder.Default
    private Integer revision = 1;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;

    // Transient field for returning decompressed document content to the client
    @Transient
    private String content;

    @Transient
    public Double getSavingsPercentage() {
        if (contentSizeBytes == null || contentSizeBytes == 0 || compressedSizeBytes == null) {
            return 0.0;
        }
        double raw = ((double) (contentSizeBytes - compressedSizeBytes) / contentSizeBytes) * 100.0;
        return Math.max(0.0, Math.round(raw * 10.0) / 10.0);
    }
}
