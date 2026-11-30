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

    // Overloaded convenience methods for internal/test invocation
    default CategoryResponse createCategory(CreateCategoryRequest request) {
        return createCategory(request, "Recall4224");
    }

    default void deleteCategory(Long id) {
        deleteCategory(id, "Recall4224", true);
    }

    default void deleteCategoryBySlug(String slug) {
        deleteCategoryBySlug(slug, "Recall4224", true);
    }
}
