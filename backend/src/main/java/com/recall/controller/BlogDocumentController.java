package com.recall.controller;

import com.recall.dto.request.CreateBlogRequest;
import com.recall.dto.request.UpdateBlogRequest;
import com.recall.dto.response.ApiResponse;
import com.recall.dto.response.BlogDocumentResponse;
import com.recall.service.BlogDocumentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/blogs")
@RequiredArgsConstructor
@Tag(name = "Blog Document Controller", description = "Endpoints for Notion-style free-flowing block documents and technical articles")
public class BlogDocumentController {

    private final BlogDocumentService blogService;

    @GetMapping
    @Operation(summary = "Get all blogs", description = "Retrieves all active blog documents (summary view)")
    public ResponseEntity<ApiResponse<List<BlogDocumentResponse>>> getAllBlogs() {
        List<BlogDocumentResponse> blogs = blogService.getAllBlogs();
        return ResponseEntity.ok(ApiResponse.success(blogs));
    }

    @GetMapping("/favorites")
    @Operation(summary = "Get favorite blogs", description = "Retrieves starred blog documents")
    public ResponseEntity<ApiResponse<List<BlogDocumentResponse>>> getFavoriteBlogs() {
        List<BlogDocumentResponse> blogs = blogService.getFavoriteBlogs();
        return ResponseEntity.ok(ApiResponse.success(blogs));
    }

    @GetMapping("/search")
    @Operation(summary = "Search blogs", description = "Searches blogs across title, summary, category, author, and tags")
    public ResponseEntity<ApiResponse<List<BlogDocumentResponse>>> searchBlogs(@RequestParam String q) {
        List<BlogDocumentResponse> results = blogService.searchBlogs(q);
        return ResponseEntity.ok(ApiResponse.success(results));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get blog by ID", description = "Retrieves a single blog document including full decompressed content blocks")
    public ResponseEntity<ApiResponse<BlogDocumentResponse>> getBlogById(@PathVariable Long id) {
        BlogDocumentResponse blog = blogService.getBlogById(id, true);
        return ResponseEntity.ok(ApiResponse.success(blog));
    }

    @GetMapping("/slug/{slug}")
    @Operation(summary = "Get blog by slug", description = "Retrieves a single blog document by URL slug with decompressed blocks")
    public ResponseEntity<ApiResponse<BlogDocumentResponse>> getBlogBySlug(@PathVariable String slug) {
        BlogDocumentResponse blog = blogService.getBlogBySlug(slug, true);
        return ResponseEntity.ok(ApiResponse.success(blog));
    }

    @PostMapping
    @Operation(summary = "Create blog document", description = "Creates a new blank or drafted blog document with GZIP storage")
    public ResponseEntity<ApiResponse<BlogDocumentResponse>> createBlog(
            @Valid @RequestBody CreateBlogRequest request,
            Authentication authentication
    ) {
        String username = extractUsername(authentication, request.getAuthor());
        BlogDocumentResponse created = blogService.createBlog(request, username);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(created, "Blog document created successfully"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update blog document", description = "Updates blog metadata and decompressed/compressed content blocks")
    public ResponseEntity<ApiResponse<BlogDocumentResponse>> updateBlog(
            @PathVariable Long id,
            @Valid @RequestBody UpdateBlogRequest request,
            Authentication authentication
    ) {
        String username = extractUsername(authentication, request.getAuthor());
        boolean isAdmin = checkIsAdmin(authentication);
        BlogDocumentResponse updated = blogService.updateBlog(id, request, username, isAdmin);
        return ResponseEntity.ok(ApiResponse.success(updated, "Blog document saved"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete blog document", description = "Removes a blog document and deletes its compressed B2 blob")
    public ResponseEntity<ApiResponse<Void>> deleteBlog(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String username = extractUsername(authentication, null);
        boolean isAdmin = checkIsAdmin(authentication);
        blogService.deleteBlog(id, username, isAdmin);
        return ResponseEntity.ok(ApiResponse.success(null, "Blog document removed"));
    }

    @PatchMapping("/{id}/favorite")
    @Operation(summary = "Toggle favorite status", description = "Stars or unstars a blog document")
    public ResponseEntity<ApiResponse<BlogDocumentResponse>> toggleFavorite(
            @PathVariable Long id,
            Authentication authentication
    ) {
        String username = extractUsername(authentication, null);
        boolean isAdmin = checkIsAdmin(authentication);
        BlogDocumentResponse updated = blogService.toggleFavorite(id, username, isAdmin);
        return ResponseEntity.ok(ApiResponse.success(updated, "Favorite updated"));
    }

    private String extractUsername(Authentication authentication, String fallbackAuthor) {
        if (authentication != null && authentication.isAuthenticated() && !"anonymousUser".equals(authentication.getName())) {
            return authentication.getName();
        }
        if (fallbackAuthor != null && !fallbackAuthor.isBlank()) {
            return fallbackAuthor.trim();
        }
        return "Guest";
    }

    private boolean checkIsAdmin(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }
        return authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }
}
