package com.recall.repository;

import com.recall.entity.BlogDocumentEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BlogDocumentRepository extends JpaRepository<BlogDocumentEntity, Long> {

    List<BlogDocumentEntity> findAllByIsArchivedFalseOrderByCreatedAtDesc();

    List<BlogDocumentEntity> findAllByIsArchivedFalseAndIsFavoriteTrueOrderByCreatedAtDesc();

    Optional<BlogDocumentEntity> findBySlug(String slug);

    List<BlogDocumentEntity> findByAuthorIgnoreCaseAndIsArchivedFalseOrderByCreatedAtDesc(String author);

    @Query("SELECT b FROM BlogDocumentEntity b WHERE b.isArchived = false AND " +
           "(LOWER(b.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(b.summary) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(b.category) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(b.tags) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(b.author) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "ORDER BY b.createdAt DESC")
    List<BlogDocumentEntity> searchBlogs(@Param("query") String query);
}
