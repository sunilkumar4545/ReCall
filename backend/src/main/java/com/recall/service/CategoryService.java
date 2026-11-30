package com.recall.service;

import com.recall.dto.request.CreateCategoryRequest;
import com.recall.dto.response.CategoryResponse;

import java.util.List;

/**
 * CategoryService
 * 
 * Interface for managing technical categories and topic indexes.
 */
public interface CategoryService {

    List<CategoryResponse> getAllCategories();

    CategoryResponse getCategoryBySlug(String slug);

    CategoryResponse createCategory(CreateCategoryRequest request, String username);

    void deleteCategory(Long id, String username, boolean isAdmin);

    void deleteCategoryBySlug(String slug, String username, boolean isAdmin);
}
