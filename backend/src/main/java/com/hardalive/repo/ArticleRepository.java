package com.hardalive.repo;

import com.hardalive.domain.Article;
import com.hardalive.domain.ArticleStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ArticleRepository extends JpaRepository<Article, Long> {

    Optional<Article> findBySlug(String slug);

    boolean existsBySlug(String slug);

    long countByStatus(ArticleStatus status);

    @Query("select coalesce(sum(a.views), 0) from Article a")
    long sumViews();

    @Query("""
            select a from Article a
            where a.status = :status
              and a.publishedAt is not null and a.publishedAt <= :now
              and (:categorySlug is null or a.category.slug = :categorySlug)
              and (:q is null or lower(a.title) like lower(concat('%', :q, '%'))
                              or lower(a.excerpt) like lower(concat('%', :q, '%')))
            """)
    Page<Article> findPublic(@Param("status") ArticleStatus status,
                             @Param("now") LocalDateTime now,
                             @Param("categorySlug") String categorySlug,
                             @Param("q") String q,
                             Pageable pageable);

    List<Article> findByStatusAndPublishedAtBeforeAndFeaturedTrueOrderByPublishedAtDesc(
            ArticleStatus status, LocalDateTime now, Pageable pageable);

    List<Article> findByStatusAndPublishedAtBeforeAndBreakingTrueOrderByPublishedAtDesc(
            ArticleStatus status, LocalDateTime now, Pageable pageable);

    List<Article> findByStatusAndPublishedAtBeforeOrderByViewsDesc(
            ArticleStatus status, LocalDateTime now, Pageable pageable);

    List<Article> findByIdInAndStatusAndPublishedAtBefore(Collection<Long> ids, ArticleStatus status, LocalDateTime now);

    @Query("""
            select a from Article a
            where a.status = com.hardalive.domain.ArticleStatus.PUBLISHED
              and a.publishedAt <= :now
              and a.id <> :excludeId
              and (:categoryId is null or a.category.id = :categoryId)
            order by a.publishedAt desc
            """)
    List<Article> findRelated(@Param("now") LocalDateTime now,
                              @Param("excludeId") Long excludeId,
                              @Param("categoryId") Long categoryId,
                              Pageable pageable);

    Optional<Article> findFirstByStatusAndPublishedAtLessThanOrderByPublishedAtDesc(
            ArticleStatus status, LocalDateTime at);

    Optional<Article> findFirstByStatusAndPublishedAtGreaterThanOrderByPublishedAtAsc(
            ArticleStatus status, LocalDateTime at);

    @Query("""
            select a from Article a
            where (:status is null or a.status = :status)
              and (:q is null or lower(a.title) like lower(concat('%', :q, '%')))
            """)
    Page<Article> findAdmin(@Param("status") ArticleStatus status,
                            @Param("q") String q,
                            Pageable pageable);

    @Query("select a.category.name as name, count(a) as count from Article a where a.category is not null and a.status = com.hardalive.domain.ArticleStatus.PUBLISHED group by a.category.id, a.category.name")
    List<Object[]> countByCategory();

    long countByCategoryId(Long categoryId);

    List<Article> findByStatusAndPublishedAtBeforeAndCategorySlugOrderByPublishedAtDesc(
            ArticleStatus status, LocalDateTime now, String categorySlug, Pageable pageable);

    List<Article> findByStatusAndPublishedAtBeforeAndVideoUrlIsNotNullOrderByPublishedAtDesc(
            ArticleStatus status, LocalDateTime now, Pageable pageable);

    List<Article> findByStatusAndScheduledAtBefore(ArticleStatus status, LocalDateTime at);

    List<Article> findTop5ByStatusOrderByViewsDesc(ArticleStatus status);

    List<Article> findTop8ByStatusOrderByViewsDesc(ArticleStatus status);
}
