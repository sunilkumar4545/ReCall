package com.recall.storage;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.recall.common.util.GzipCompressionUtil;
import com.recall.storage.config.StorageProperties;
import lombok.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.concurrent.ConcurrentHashMap;

/**
 * ClaimCheckStorageManager
 * 
 * Orchestrates the Claim-Check Pattern:
 * 1. Bundles large text & code content into a JSON payload.
 * 2. Compresses the payload via Java's GZIPOutputStream (70-85% size shrink).
 * 3. Uploads the .json.gz file to S3 Object Storage (Backblaze B2 / Tigris) or Local storage.
 * 4. Yields a lightweight reference (key + stats) to be stored in Neon PostgreSQL.
 * 5. On read, fetches and decompresses on-the-fly with GZIPInputStream with in-memory caching.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ClaimCheckStorageManager {

    private final StorageProperties properties;
    private final LocalStorageService localStorageService;
    private final S3CompatibleStorageService s3Service;
    private final ObjectMapper objectMapper = new ObjectMapper()
            .setSerializationInclusion(JsonInclude.Include.NON_NULL);

    private static final int MAX_CACHE_SIZE = 500;
    private static final long MISSING_KEY_TTL_MS = 5 * 60 * 1000L; // 5 minutes
    private final ConcurrentHashMap<String, CachedPayload> entryCache = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, CachedBlog> blogCache = new ConcurrentHashMap<>();

    private record CachedPayload(MemoryBlobPayload payload, long missingTimestampMs) {
        boolean isMissingExpired() {
            return missingTimestampMs > 0 && (System.currentTimeMillis() - missingTimestampMs > MISSING_KEY_TTL_MS);
        }
    }

    private record CachedBlog(String content, long missingTimestampMs) {
        boolean isMissingExpired() {
            return missingTimestampMs > 0 && (System.currentTimeMillis() - missingTimestampMs > MISSING_KEY_TTL_MS);
        }
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MemoryBlobPayload {
        private String explanation;
        private String codeSnippet;
    }

    @Getter
    @AllArgsConstructor
    public static class ClaimCheckResult {
        private final String contentKey;
        private final long rawSizeBytes;
        private final long compressedSizeBytes;
        private final double savingsPercent;
    }

    /**
     * Determines active storage provider based on configuration.
     */
    private ObjectStorageService getActiveStorage() {
        String type = properties.getType();
        if ("s3".equalsIgnoreCase(type) || ("auto".equalsIgnoreCase(type) && s3Service.isReady())) {
            return s3Service;
        }
        return localStorageService;
    }

    /**
     * Stores explanation and code snippet as a compressed Claim-Check blob.
     * 
     * @param categorySlug Category slug
     * @param entryId Entry ID (or temporary identifier)
     * @param explanation Long explanation markdown/text
     * @param codeSnippet Code snippet
     * @return ClaimCheckResult with key, raw bytes, compressed bytes, and savings %
     */
    public ClaimCheckResult storeContent(String categorySlug, Long entryId, String explanation, String codeSnippet) {
        try {
            MemoryBlobPayload payload = MemoryBlobPayload.builder()
                    .explanation(explanation != null ? explanation : "")
                    .codeSnippet(codeSnippet != null ? codeSnippet : "")
                    .build();

            // 1. Serialize to JSON
            String json = objectMapper.writeValueAsString(payload);
            byte[] rawBytes = json.getBytes(StandardCharsets.UTF_8);
            long rawSize = rawBytes.length;

            // 2. Compress via GZIP
            byte[] compressedBytes = GzipCompressionUtil.compressBytes(rawBytes);
            long compressedSize = compressedBytes.length;
            double savings = GzipCompressionUtil.calculateSavingsPercentage(rawSize, compressedSize);

            // 3. Build unique storage key
            String safeCategory = (categorySlug != null && !categorySlug.isBlank()) ? categorySlug.trim().toLowerCase() : "general";
            String key = String.format("entries/%s/%d.json.gz", safeCategory, entryId != null ? entryId : System.currentTimeMillis());

            // 4. Upload to Object Storage
            ObjectStorageService activeStorage = getActiveStorage();
            activeStorage.upload(key, compressedBytes, "application/gzip");

            if (entryCache.size() >= MAX_CACHE_SIZE) {
                entryCache.clear();
            }
            entryCache.put(key, new CachedPayload(payload, 0L));

            log.info("Claim-Check Stored [{}]: key='{}' | raw: {} bytes -> compressed: {} bytes ({}% saved)",
                    activeStorage.getStorageType(), key, rawSize, compressedSize, String.format("%.1f", savings));

            return new ClaimCheckResult(key, rawSize, compressedSize, savings);
        } catch (Exception e) {
            log.error("Failed to store Claim-Check blob: {}", e.getMessage(), e);
            throw new RuntimeException("Claim-Check storage failure: " + e.getMessage(), e);
        }
    }

    /**
     * Stores content using a specific, predetermined storage key (e.g. for safe versioned updates).
     */
    public ClaimCheckResult storeContentWithKey(String customKey, String explanation, String codeSnippet) {
        try {
            MemoryBlobPayload payload = MemoryBlobPayload.builder()
                    .explanation(explanation != null ? explanation : "")
                    .codeSnippet(codeSnippet != null ? codeSnippet : "")
                    .build();

            String json = objectMapper.writeValueAsString(payload);
            byte[] rawBytes = json.getBytes(StandardCharsets.UTF_8);
            long rawSize = rawBytes.length;

            byte[] compressedBytes = GzipCompressionUtil.compressBytes(rawBytes);
            long compressedSize = compressedBytes.length;
            double savings = GzipCompressionUtil.calculateSavingsPercentage(rawSize, compressedSize);

            ObjectStorageService activeStorage = getActiveStorage();
            activeStorage.upload(customKey, compressedBytes, "application/gzip");

            if (entryCache.size() >= MAX_CACHE_SIZE) {
                entryCache.clear();
            }
            entryCache.put(customKey, new CachedPayload(payload, 0L));

            log.info("Claim-Check Stored Versioned [{}]: key='{}' | raw: {} -> compressed: {} ({}% saved)",
                    activeStorage.getStorageType(), customKey, rawSize, compressedSize, String.format("%.1f", savings));

            return new ClaimCheckResult(customKey, rawSize, compressedSize, savings);
        } catch (Exception e) {
            log.error("Failed to store versioned Claim-Check blob '{}': {}", customKey, e.getMessage(), e);
            throw new RuntimeException("Claim-Check storage failure: " + e.getMessage(), e);
        }
    }

    /**
     * Retrieves and decompresses content by storage key (with in-memory cache and single-hop lookup).
     */
    public MemoryBlobPayload fetchContent(String contentKey) {
        if (contentKey == null || contentKey.isBlank()) {
            return new MemoryBlobPayload("", "");
        }

        CachedPayload cached = entryCache.get(contentKey);
        if (cached != null && !cached.isMissingExpired()) {
            return cached.payload();
        }

        try {
            ObjectStorageService activeStorage = getActiveStorage();
            byte[] compressedBytes = new byte[0];

            // Try local cache/disk first if active is local, or direct single-shot download without double headObject
            if (activeStorage == localStorageService) {
                if (localStorageService.exists(contentKey)) {
                    compressedBytes = localStorageService.download(contentKey);
                } else if (s3Service.isReady()) {
                    compressedBytes = s3Service.download(contentKey);
                }
            } else {
                // Active is S3: download directly (handles 404 cleanly), fallback to local disk only if missing
                if (localStorageService.exists(contentKey)) {
                    compressedBytes = localStorageService.download(contentKey);
                } else {
                    compressedBytes = activeStorage.download(contentKey);
                }
            }

            if (compressedBytes == null || compressedBytes.length == 0) {
                log.debug("Claim-Check blob not found in any storage for key: '{}'", contentKey);
                MemoryBlobPayload empty = new MemoryBlobPayload("", "");
                if (entryCache.size() < MAX_CACHE_SIZE) {
                    entryCache.put(contentKey, new CachedPayload(empty, System.currentTimeMillis()));
                }
                return empty;
            }

            // Decompress GZIP bytes
            byte[] decompressedBytes = GzipCompressionUtil.decompressBytes(compressedBytes);
            String json = new String(decompressedBytes, StandardCharsets.UTF_8);

            MemoryBlobPayload payload = objectMapper.readValue(json, MemoryBlobPayload.class);
            if (entryCache.size() >= MAX_CACHE_SIZE) {
                entryCache.clear();
            }
            entryCache.put(contentKey, new CachedPayload(payload, 0L));
            return payload;
        } catch (Exception e) {
            log.warn("Failed to fetch or decompress Claim-Check blob for key='{}': {}", contentKey, e.getMessage());
            MemoryBlobPayload empty = new MemoryBlobPayload("", "");
            if (entryCache.size() < MAX_CACHE_SIZE) {
                entryCache.put(contentKey, new CachedPayload(empty, System.currentTimeMillis()));
            }
            return empty;
        }
    }

    /**
     * Stores full blog document JSON compressed via GZIP into Object Storage (B2 / Local).
     */
    public ClaimCheckResult storeBlogContent(String customKey, String documentJson) {
        try {
            String raw = (documentJson != null) ? documentJson : "[]";
            byte[] rawBytes = raw.getBytes(StandardCharsets.UTF_8);
            long rawSize = rawBytes.length;

            byte[] compressedBytes = GzipCompressionUtil.compressBytes(rawBytes);
            long compressedSize = compressedBytes.length;
            double savings = GzipCompressionUtil.calculateSavingsPercentage(rawSize, compressedSize);

            ObjectStorageService activeStorage = getActiveStorage();
            activeStorage.upload(customKey, compressedBytes, "application/gzip");

            if (blogCache.size() >= MAX_CACHE_SIZE) {
                blogCache.clear();
            }
            blogCache.put(customKey, new CachedBlog(raw, 0L));

            log.info("Blog Document Stored [{}]: key='{}' | raw: {} bytes -> compressed: {} bytes ({}% saved)",
                    activeStorage.getStorageType(), customKey, rawSize, compressedSize, String.format("%.1f", savings));

            return new ClaimCheckResult(customKey, rawSize, compressedSize, savings);
        } catch (Exception e) {
            log.error("Failed to store blog claim-check blob '{}': {}", customKey, e.getMessage(), e);
            throw new RuntimeException("Blog storage failure: " + e.getMessage(), e);
        }
    }

    /**
     * Retrieves and decompresses blog document JSON by content key.
     */
    public String fetchBlogContent(String contentKey) {
        if (contentKey == null || contentKey.isBlank()) {
            return "[]";
        }

        CachedBlog cached = blogCache.get(contentKey);
        if (cached != null && !cached.isMissingExpired()) {
            return cached.content();
        }

        try {
            ObjectStorageService activeStorage = getActiveStorage();
            byte[] compressedBytes = new byte[0];

            if (activeStorage == localStorageService) {
                if (localStorageService.exists(contentKey)) {
                    compressedBytes = localStorageService.download(contentKey);
                } else if (s3Service.isReady()) {
                    compressedBytes = s3Service.download(contentKey);
                }
            } else {
                if (localStorageService.exists(contentKey)) {
                    compressedBytes = localStorageService.download(contentKey);
                } else {
                    compressedBytes = activeStorage.download(contentKey);
                }
            }

            if (compressedBytes == null || compressedBytes.length == 0) {
                log.debug("Blog storage key not found in active or fallback stores: '{}'", contentKey);
                if (blogCache.size() < MAX_CACHE_SIZE) {
                    blogCache.put(contentKey, new CachedBlog("[]", System.currentTimeMillis()));
                }
                return "[]";
            }

            byte[] rawBytes = GzipCompressionUtil.decompressBytes(compressedBytes);
            String result = new String(rawBytes, StandardCharsets.UTF_8);
            if (blogCache.size() >= MAX_CACHE_SIZE) {
                blogCache.clear();
            }
            blogCache.put(contentKey, new CachedBlog(result, 0L));
            return result;
        } catch (Exception e) {
            log.warn("Failed to retrieve/decompress blog blob for key '{}': {}", contentKey, e.getMessage());
            if (blogCache.size() < MAX_CACHE_SIZE) {
                blogCache.put(contentKey, new CachedBlog("[]", System.currentTimeMillis()));
            }
            return "[]";
        }
    }

    /**
     * Deletes a Claim-Check blob from object storage and evicts cache.
     */
    public void deleteContent(String contentKey) {
        if (contentKey == null || contentKey.isBlank()) return;

        entryCache.remove(contentKey);
        blogCache.remove(contentKey);

        try {
            getActiveStorage().delete(contentKey);
            if (localStorageService.exists(contentKey)) {
                localStorageService.delete(contentKey);
            }
        } catch (Exception e) {
            log.warn("Failed to delete Claim-Check blob '{}': {}", contentKey, e.getMessage());
        }
    }
}
