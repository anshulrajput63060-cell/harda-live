package com.hardalive.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "page_views", indexes = {
        @Index(name = "idx_pageviews_created", columnList = "createdAt"),
        @Index(name = "idx_pageviews_article", columnList = "articleId")
})
@Getter
@Setter
@NoArgsConstructor
public class PageView extends BaseEntity {

    @Column(length = 300)
    private String path;

    private Long articleId;

    @Column(length = 64)
    private String ipHash;

    @Column(length = 300)
    private String userAgent;

    public PageView(String path, Long articleId, String ipHash, String userAgent) {
        this.path = path;
        this.articleId = articleId;
        this.ipHash = ipHash;
        this.userAgent = userAgent;
    }
}
