package com.hardalive.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "articles", indexes = {
        @Index(name = "idx_articles_status_published", columnList = "status,published_at"),
        @Index(name = "idx_articles_slug", columnList = "slug", unique = true),
        @Index(name = "idx_articles_category", columnList = "category_id")
})
@Getter
@Setter
@NoArgsConstructor
public class Article extends BaseEntity {

    @Column(nullable = false, unique = true, length = 200)
    private String slug;

    @Column(nullable = false, length = 250)
    private String title;

    @Column(length = 250)
    private String titleEn;

    @Column(nullable = false, length = 500)
    private String excerpt;

    @Column(length = 500)
    private String excerptEn;

    @Lob
    @Column(nullable = false)
    private String content;

    @Lob
    private String contentEn;

    @Column(length = 1000)
    private String imageUrl;

    @Column(length = 250)
    private String imageAlt;

    @Column(length = 500)
    private String videoUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ArticleStatus status = ArticleStatus.DRAFT;

    private LocalDateTime publishedAt;

    private LocalDateTime scheduledAt;

    @Column(nullable = false)
    private int readingTime = 1;

    @Column(nullable = false)
    private long views = 0;

    @Column(nullable = false)
    private boolean featured = false;

    @Column(nullable = false)
    private boolean breaking = false;

    @Column(nullable = false)
    private boolean sponsored = false;

    @Column(length = 80)
    private String seoTitle;

    @Column(length = 200)
    private String seoDescription;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id")
    private User author;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
            name = "article_tags",
            joinColumns = @JoinColumn(name = "article_id"),
            inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<Tag> tags = new LinkedHashSet<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "article_images", joinColumns = @JoinColumn(name = "article_id"))
    @OrderColumn(name = "position")
    private List<ImageRef> gallery = new ArrayList<>();
}
