package com.recall.service;

import com.recall.dto.request.CreateBlogRequest;
import com.recall.dto.request.UpdateBlogRequest;
import com.recall.dto.response.BlogDocumentResponse;

import java.util.List;

public interface BlogDocumentService {
    List<BlogDocumentResponse> getAllBlogs();
    List<BlogDocumentResponse> getFavoriteBlogs();
    List<BlogDocumentResponse> searchBlogs(String query);
    BlogDocumentResponse getBlogById(Long id, boolean includeContent);
    BlogDocumentResponse getBlogBySlug(String slug, boolean includeContent);
    BlogDocumentResponse createBlog(CreateBlogRequest request, String author);
    BlogDocumentResponse updateBlog(Long id, UpdateBlogRequest request, String username, boolean isAdmin);
    void deleteBlog(Long id, String username, boolean isAdmin);
    BlogDocumentResponse toggleFavorite(Long id, String username, boolean isAdmin);
}
