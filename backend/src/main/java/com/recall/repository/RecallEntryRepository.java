package com.recall.repository;

import com.recall.entity.RecallEntryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecallEntryRepository extends JpaRepository<RecallEntryEntity, Long> {

    @Query("SELECT e FROM RecallEntryEntity e JOIN FETCH e.category ORDER BY e.createdAt DESC")
    List<RecallEntryEntity> findAllWithCategoryOrderByCreatedAtDesc();

    @Query("SELECT e FROM RecallEntryEntity e JOIN FETCH e.category WHERE e.category.slug = :slug ORDER BY e.createdAt DESC")
    List<RecallEntryEntity> findByCategorySlugWithCategoryOrderByCreatedAtDesc(@Param("slug") String slug);

    @Query("SELECT e FROM RecallEntryEntity e JOIN FETCH e.category WHERE e.id = :id")
    java.util.Optional<RecallEntryEntity> findByIdWithCategory(@Param("id") Long id);

    @Query("SELECT e.category.slug, COUNT(e) FROM RecallEntryEntity e GROUP BY e.category.slug")
    List<Object[]> countEntriesGroupedByCategorySlug();

    List<RecallEntryEntity> findAllByOrderByCreatedAtDesc();

    List<RecallEntryEntity> findByCategory_SlugOrderByCreatedAtDesc(String slug);

    long countByCategory_Slug(String slug);

    long countByCreatedBy(String createdBy);

    List<RecallEntryEntity> findByCreatedByOrderByCreatedAtDesc(String createdBy);

    @Query("SELECT e FROM RecallEntryEntity e JOIN FETCH e.category WHERE " +
           "LOWER(e.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(e.summary) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(e.explanation) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "ORDER BY e.createdAt DESC")
    List<RecallEntryEntity> searchEntries(@Param("query") String query);
}
