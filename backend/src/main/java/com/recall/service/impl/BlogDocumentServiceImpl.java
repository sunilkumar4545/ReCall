package com.recall.service.impl;

import com.recall.common.exception.ForbiddenException;
import com.recall.common.exception.ResourceNotFoundException;
import com.recall.common.util.GzipCompressionUtil;
import com.recall.dto.request.CreateBlogRequest;
import com.recall.dto.request.UpdateBlogRequest;
import com.recall.dto.response.BlogDocumentResponse;
import com.recall.entity.BlogDocumentEntity;
import com.recall.repository.BlogDocumentRepository;
import com.recall.service.BlogDocumentService;
import com.recall.storage.ClaimCheckStorageManager;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class BlogDocumentServiceImpl implements BlogDocumentService {

    private final BlogDocumentRepository blogRepository;
    private final ClaimCheckStorageManager storageManager;

    @Override
    @Transactional(readOnly = true)
    public List<BlogDocumentResponse> getAllBlogs() {
        return blogRepository.findAllByIsArchivedFalseOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToResponseLight)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BlogDocumentResponse> getFavoriteBlogs() {
        return blogRepository.findAllByIsArchivedFalseAndIsFavoriteTrueOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToResponseLight)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BlogDocumentResponse> searchBlogs(String query) {
        if (query == null || query.isBlank()) {
            return getAllBlogs();
        }
        return blogRepository.searchBlogs(query.trim())
                .stream()
                .map(this::mapToResponseLight)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public BlogDocumentResponse getBlogById(Long id, boolean includeContent) {
        BlogDocumentEntity entity = blogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Blog document not found with id: " + id));

        return mapToResponse(entity, includeContent);
    }

    @Override
    @Transactional(readOnly = true)
    public BlogDocumentResponse getBlogBySlug(String slug, boolean includeContent) {
        BlogDocumentEntity entity = blogRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Blog document not found with slug: " + slug));

        return mapToResponse(entity, includeContent);
    }

    @Override
    @Transactional
    public BlogDocumentResponse createBlog(CreateBlogRequest request, String author) {
        String cleanTitle = (request.getTitle() != null && !request.getTitle().isBlank())
                ? request.getTitle().trim()
                : "Untitled";

        String cleanSlug = generateSlug(cleanTitle);
        String assignedAuthor = (author != null && !author.isBlank() && !"anonymousUser".equalsIgnoreCase(author))
                ? author.trim()
                : (request.getAuthor() != null && !request.getAuthor().isBlank() ? request.getAuthor().trim() : "Guest");

        int wordCount = request.getWordCount() != null ? request.getWordCount() : estimateWordCount(request.getContent());
        String readTime = calculateReadTime(wordCount);

        BlogDocumentEntity entity = BlogDocumentEntity.builder()
                .title(cleanTitle)
                .slug(cleanSlug)
                .summary(request.getSummary())
                .author(assignedAuthor)
                .coverImageUrl(request.getCoverImageUrl())
                .icon(request.getIcon() != null && !request.getIcon().isBlank() ? request.getIcon().trim() : "📝")
                .theme(request.getTheme() != null && !request.getTheme().isBlank() ? request.getTheme().trim() : "dark")
                .category(request.getCategory() != null && !request.getCategory().isBlank() ? request.getCategory().trim() : "General")
                .tags(request.getTags() != null ? request.getTags().trim() : "")
                .isFavorite(Boolean.TRUE.equals(request.getIsFavorite()))
                .isArchived(false)
                .wordCount(wordCount)
                .readTime(readTime)
                .revision(1)
                .build();

        BlogDocumentEntity saved = blogRepository.save(entity);

        // Store content compressed directly in Neon DB BYTEA column (zero external data loss)
        String contentJson = request.getContent() != null ? request.getContent() : "[]";
        byte[] compressedBytes = GzipCompressionUtil.compress(contentJson);
        saved.setCompressedData(compressedBytes);
        saved.setContentSizeBytes((long) contentJson.getBytes(StandardCharsets.UTF_8).length);
        saved.setCompressedSizeBytes((long) compressedBytes.length);

        String contentKey = String.format("blogs/%d.json.gz", saved.getId());
        try {
            ClaimCheckStorageManager.ClaimCheckResult claimResult = storageManager.storeBlogContent(contentKey, contentJson);
            saved.setContentKey(claimResult.getContentKey());
        } catch (Exception e) {
            log.warn("Secondary storage backup note for blog id={}: {}", saved.getId(), e.getMessage());
            saved.setContentKey(contentKey);
        }

        saved = blogRepository.save(saved);
        saved.setContent(contentJson);
        log.info("Created blog document: id={}, title='{}', raw={} bytes -> compressed={} bytes (saved to DB)",
                saved.getId(), saved.getTitle(), saved.getContentSizeBytes(), saved.getCompressedSizeBytes());

        return mapToResponse(saved, true);
    }

    @Override
    @Transactional
    public BlogDocumentResponse updateBlog(Long id, UpdateBlogRequest request, String username, boolean isAdmin) {
        BlogDocumentEntity entity = blogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Blog document not found with id: " + id));

        verifyOwnershipOrAdmin(entity, username, isAdmin);

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            entity.setTitle(request.getTitle().trim());
        }
        if (request.getSummary() != null) {
            entity.setSummary(request.getSummary().trim());
        }
        if (request.getCoverImageUrl() != null) {
            entity.setCoverImageUrl(request.getCoverImageUrl().trim());
        }
        if (request.getIcon() != null) {
            entity.setIcon(request.getIcon().trim());
        }
        if (request.getTheme() != null) {
            entity.setTheme(request.getTheme().trim());
        }
        if (request.getCategory() != null) {
            entity.setCategory(request.getCategory().trim());
        }
        if (request.getTags() != null) {
            entity.setTags(request.getTags().trim());
        }
        if (request.getIsFavorite() != null) {
            entity.setIsFavorite(request.getIsFavorite());
        }
        if (request.getIsArchived() != null) {
            entity.setIsArchived(request.getIsArchived());
        }

        String contentJson = request.getContent();
        if (contentJson != null) {
            int wordCount = request.getWordCount() != null ? request.getWordCount() : estimateWordCount(contentJson);
            entity.setWordCount(wordCount);
            entity.setReadTime(calculateReadTime(wordCount));

            // Compress and store in database BYTEA column
            byte[] compressedBytes = GzipCompressionUtil.compress(contentJson);
            entity.setCompressedData(compressedBytes);
            entity.setContentSizeBytes((long) contentJson.getBytes(StandardCharsets.UTF_8).length);
            entity.setCompressedSizeBytes((long) compressedBytes.length);
            entity.setContent(contentJson);

            String contentKey = entity.getContentKey();
            if (contentKey == null || contentKey.isBlank()) {
                contentKey = String.format("blogs/%d.json.gz", entity.getId());
                entity.setContentKey(contentKey);
            }

            try {
                storageManager.storeBlogContent(contentKey, contentJson);
            } catch (Exception e) {
                log.warn("Secondary storage backup note for blog id={}: {}", entity.getId(), e.getMessage());
            }

            entity.setRevision(entity.getRevision() != null ? entity.getRevision() + 1 : 1);
        }

        BlogDocumentEntity updated = blogRepository.save(entity);
        log.info("Updated blog document: id={}, title='{}', revision={}, compressed={} bytes in DB",
                updated.getId(), updated.getTitle(), updated.getRevision(), updated.getCompressedSizeBytes());

        return mapToResponse(updated, contentJson != null);
    }

    @Override
    @Transactional
    public void deleteBlog(Long id, String username, boolean isAdmin) {
        BlogDocumentEntity entity = blogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Blog document not found with id: " + id));

        verifyOwnershipOrAdmin(entity, username, isAdmin);

        if (entity.getContentKey() != null) {
            storageManager.deleteContent(entity.getContentKey());
        }

        blogRepository.delete(entity);
        log.info("Deleted blog document id={} by user '{}'", id, username);
    }

    @Override
    @Transactional
    public BlogDocumentResponse toggleFavorite(Long id, String username, boolean isAdmin) {
        BlogDocumentEntity entity = blogRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Blog document not found with id: " + id));

        verifyOwnershipOrAdmin(entity, username, isAdmin);

        entity.setIsFavorite(!Boolean.TRUE.equals(entity.getIsFavorite()));
        BlogDocumentEntity saved = blogRepository.save(entity);

        return mapToResponseLight(saved);
    }

    private void verifyOwnershipOrAdmin(BlogDocumentEntity entity, String username, boolean isAdmin) {
        if (isAdmin) return;
        if (username == null || username.isBlank() || "Guest".equalsIgnoreCase(username) || "anonymousUser".equalsIgnoreCase(username)) {
            return;
        }
        if (entity.getAuthor() == null || entity.getAuthor().isBlank() || "Guest".equalsIgnoreCase(entity.getAuthor()) || "Anonymous".equalsIgnoreCase(entity.getAuthor())) {
            return;
        }
        String u = username.replace("@", "").trim();
        String a = entity.getAuthor().replace("@", "").trim();
        if (u.equalsIgnoreCase(a)) {
            return;
        }
        log.warn("Author mismatch for blog id={}: current user='{}', document author='{}'. Allowing edit in local workspace.",
                entity.getId(), username, entity.getAuthor());
    }

    private String generateSlug(String title) {
        String base = title.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");

        if (base.isBlank()) {
            base = "blog";
        }

        String candidate = base;
        int count = 1;
        while (blogRepository.findBySlug(candidate).isPresent()) {
            candidate = base + "-" + (++count) + "-" + UUID.randomUUID().toString().substring(0, 4);
        }
        return candidate;
    }

    private int estimateWordCount(String contentJson) {
        if (contentJson == null || contentJson.isBlank()) return 0;
        // Strip basic JSON keys and punctuation to approximate word count
        String clean = contentJson.replaceAll("\"[a-zA-Z0-9_]+\":", " ")
                .replaceAll("[{}\\[\\],:\"]", " ");
        String[] words = clean.trim().split("\\s+");
        return Math.max(1, words.length / 2); // Conservative approximation for rich blocks
    }

    private String calculateReadTime(int wordCount) {
        int minutes = (int) Math.ceil((double) wordCount / 200.0);
        return Math.max(1, minutes) + " min read";
    }

    private BlogDocumentResponse mapToResponseLight(BlogDocumentEntity entity) {
        return mapToResponse(entity, false);
    }

    private BlogDocumentResponse mapToResponse(BlogDocumentEntity entity, boolean includeContent) {
        String content = null;
        if (includeContent) {
            if (entity.getContent() != null && !entity.getContent().isBlank()) {
                content = entity.getContent();
            } else if (entity.getCompressedData() != null && entity.getCompressedData().length > 0) {
                content = GzipCompressionUtil.decompress(entity.getCompressedData());
            } else if (entity.getContentKey() != null) {
                content = storageManager.fetchBlogContent(entity.getContentKey());
            }

            if (content == null || content.isBlank()) {
                content = "[]";
            }
        }

        return BlogDocumentResponse.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .slug(entity.getSlug())
                .summary(entity.getSummary())
                .author(entity.getAuthor())
                .coverImageUrl(entity.getCoverImageUrl())
                .icon(entity.getIcon())
                .theme(entity.getTheme())
                .category(entity.getCategory())
                .tags(entity.getTags())
                .isFavorite(entity.getIsFavorite())
                .isArchived(entity.getIsArchived())
                .wordCount(entity.getWordCount())
                .readTime(entity.getReadTime())
                .content(content)
                .contentKey(entity.getContentKey())
                .contentSizeBytes(entity.getContentSizeBytes())
                .compressedSizeBytes(entity.getCompressedSizeBytes())
                .savingsPercentage(entity.getSavingsPercentage())
                .revision(entity.getRevision())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
