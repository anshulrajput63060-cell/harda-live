package com.hardalive.service;

import com.hardalive.common.ApiException;
import com.hardalive.common.PageResponse;
import com.hardalive.common.Slugs;
import com.hardalive.domain.Article;
import com.hardalive.domain.ArticleStatus;
import com.hardalive.domain.Category;
import com.hardalive.domain.ImageRef;
import com.hardalive.domain.PageView;
import com.hardalive.domain.Role;
import com.hardalive.domain.Tag;
import com.hardalive.domain.User;
import com.hardalive.dto.ArticleDtos;
import com.hardalive.repo.ArticleRepository;
import com.hardalive.repo.BookmarkRepository;
import com.hardalive.repo.CategoryRepository;
import com.hardalive.repo.CommentRepository;
import com.hardalive.repo.PageViewRepository;
import com.hardalive.repo.TagRepository;
import com.hardalive.repo.UserRepository;
import com.hardalive.security.CurrentUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

@Service
public class ArticleService {

    private final ArticleRepository articleRepository;
    private final CategoryRepository categoryRepository;
    private final TagRepository tagRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;
    private final BookmarkRepository bookmarkRepository;
    private final PageViewRepository pageViewRepository;
    private final CategoryService categoryService;

    public ArticleService(ArticleRepository articleRepository,
                          CategoryRepository categoryRepository,
                          TagRepository tagRepository,
                          UserRepository userRepository,
                          CommentRepository commentRepository,
                          BookmarkRepository bookmarkRepository,
                          PageViewRepository pageViewRepository,
                          CategoryService categoryService) {
        this.articleRepository = articleRepository;
        this.categoryRepository = categoryRepository;
        this.tagRepository = tagRepository;
        this.userRepository = userRepository;
        this.commentRepository = commentRepository;
        this.bookmarkRepository = bookmarkRepository;
        this.pageViewRepository = pageViewRepository;
        this.categoryService = categoryService;
    }

    /* ------------------------------ Public reads ------------------------------ */

    @Transactional(readOnly = true)
    public PageResponse<ArticleDtos.Summary> listPublic(int page, int size, String sort, String category,
                                                        String query, String ids) {
        if (ids != null && !ids.isBlank()) {
            List<Long> parsed = Arrays.stream(ids.split(","))
                    .map(String::trim)
                    .filter(value -> value.matches("\\d+"))
                    .map(Long::valueOf)
                    .toList();
            List<Article> found = articleRepository.findByIdInAndStatusAndPublishedAtBefore(
                    parsed, ArticleStatus.PUBLISHED, LocalDateTime.now());
            List<ArticleDtos.Summary> ordered = parsed.stream()
                    .map(id -> found.stream().filter(article -> article.getId().equals(id)).findFirst().orElse(null))
                    .filter(java.util.Objects::nonNull)
                    .map(this::toSummary)
                    .toList();
            return new PageResponse<>(ordered, 0, Math.max(size, ordered.size()), ordered.size(), 1, true);
        }
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 60), sortOf(sort));
        Page<Article> result = articleRepository.findPublic(
                ArticleStatus.PUBLISHED, LocalDateTime.now(), blankToNull(category), blankToNull(query), pageable);
        return PageResponse.of(result, this::toSummary);
    }

    @Transactional(readOnly = true)
    public List<ArticleDtos.Summary> breaking(int limit) {
        return articleRepository.findByStatusAndPublishedAtBeforeAndBreakingTrueOrderByPublishedAtDesc(
                        ArticleStatus.PUBLISHED, LocalDateTime.now(), PageRequest.of(0, Math.min(limit, 20)))
                .stream().map(this::toSummary).toList();
    }

    @Transactional
    public ArticleDtos.Detail detail(String slug, String ip) {
        Article article = articleRepository.findBySlug(slug)
                .filter(item -> item.getStatus() == ArticleStatus.PUBLISHED)
                .orElseThrow(() -> ApiException.notFound("यह खबर उपलब्ध नहीं है"));
        article.setViews(article.getViews() + 1);
        articleRepository.save(article);
        pageViewRepository.save(new PageView("/news/" + slug, article.getId(),
                Integer.toHexString(String.valueOf(ip).hashCode()), null));

        LocalDateTime publishedAt = article.getPublishedAt() == null ? LocalDateTime.now() : article.getPublishedAt();
        Long categoryId = article.getCategory() == null ? null : article.getCategory().getId();
        List<ArticleDtos.Summary> related = articleRepository.findRelated(
                        LocalDateTime.now(), article.getId(), categoryId, PageRequest.of(0, 4))
                .stream().map(this::toSummary).toList();

        ArticleDtos.ArticleRef previous = articleRepository
                .findFirstByStatusAndPublishedAtLessThanOrderByPublishedAtDesc(ArticleStatus.PUBLISHED, publishedAt)
                .map(item -> new ArticleDtos.ArticleRef(item.getSlug(), item.getTitle())).orElse(null);
        ArticleDtos.ArticleRef next = articleRepository
                .findFirstByStatusAndPublishedAtGreaterThanOrderByPublishedAtAsc(ArticleStatus.PUBLISHED, publishedAt)
                .map(item -> new ArticleDtos.ArticleRef(item.getSlug(), item.getTitle())).orElse(null);

        return toDetail(article, related, previous, next);
    }

    @Transactional(readOnly = true)
    public ArticleDtos.Detail adminDetail(Long id) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("खबर नहीं मिली"));
        return toDetail(article, List.of(), null, null);
    }

    /* ------------------------------ Admin writes ------------------------------ */

    @Transactional(readOnly = true)
    public PageResponse<ArticleDtos.Summary> listAdmin(int page, int size, String status, String query) {
        ArticleStatus parsed = null;
        if (status != null && !status.isBlank()) {
            try {
                parsed = ArticleStatus.valueOf(status.toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException ignored) {
                parsed = null;
            }
        }
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        return PageResponse.of(articleRepository.findAdmin(parsed, blankToNull(query), pageable), this::toSummary);
    }

    @Transactional
    public ArticleDtos.Summary create(ArticleDtos.Request request) {
        User author = userRepository.findById(CurrentUser.require().getId())
                .orElseThrow(() -> ApiException.notFound("उपयोगकर्ता नहीं मिला"));
        Article article = new Article();
        article.setAuthor(author);
        apply(article, request, true);
        return toSummary(articleRepository.save(article));
    }

    @Transactional
    public ArticleDtos.Summary update(Long id, ArticleDtos.Request request) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("खबर नहीं मिली"));
        apply(article, request, false);
        return toSummary(articleRepository.save(article));
    }

    @Transactional
    public ArticleDtos.Summary updateStatus(Long id, String status) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("खबर नहीं मिली"));
        ArticleStatus parsed = parseStatus(status);
        article.setStatus(parsed);
        if (parsed == ArticleStatus.PUBLISHED && article.getPublishedAt() == null) {
            article.setPublishedAt(LocalDateTime.now());
        }
        return toSummary(articleRepository.save(article));
    }

    @Transactional
    public void delete(Long id) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("खबर नहीं मिली"));
        commentRepository.deleteByArticleId(id);
        bookmarkRepository.deleteByArticleId(id);
        articleRepository.delete(article);
    }

    @Transactional
    public int publishScheduled() {
        List<Article> due = articleRepository.findByStatusAndScheduledAtBefore(
                ArticleStatus.SCHEDULED, LocalDateTime.now());
        for (Article article : due) {
            article.setStatus(ArticleStatus.PUBLISHED);
            if (article.getPublishedAt() == null) {
                article.setPublishedAt(article.getScheduledAt() == null ? LocalDateTime.now() : article.getScheduledAt());
            }
        }
        articleRepository.saveAll(due);
        return due.size();
    }

    /* ------------------------------ Helpers ------------------------------ */

    private void apply(Article article, ArticleDtos.Request request, boolean isNew) {
        article.setTitle(request.title().trim());
        article.setTitleEn(request.titleEn());
        article.setExcerpt(request.excerpt().trim());
        article.setExcerptEn(request.excerptEn());
        article.setContent(request.content());
        article.setContentEn(request.contentEn());
        article.setImageUrl(request.imageUrl());
        article.setImageAlt(request.imageAlt());
        article.setVideoUrl(request.videoUrl());
        article.setFeatured(request.featured());
        article.setBreaking(request.breaking());
        article.setSponsored(request.sponsored());
        article.setSeoTitle(blankToNull(request.seoTitle()) != null ? request.seoTitle() : request.title());
        article.setSeoDescription(blankToNull(request.seoDescription()) != null
                ? request.seoDescription()
                : request.excerpt().substring(0, Math.min(200, request.excerpt().length())));
        article.setReadingTime(readingTime(request.content()));

        Category category = categoryService.require(request.categoryId());
        article.setCategory(category);

        String desiredSlug = blankToNull(request.slug()) != null ? Slugs.slugify(request.slug()) : Slugs.slugify(request.title());
        if (isNew || !desiredSlug.equals(article.getSlug())) {
            article.setSlug(Slugs.unique(desiredSlug, articleRepository::existsBySlug));
        }

        Set<Tag> tags = new LinkedHashSet<>();
        if (request.tags() != null) {
            for (String raw : request.tags()) {
                if (raw == null || raw.isBlank()) continue;
                String name = raw.trim();
                String slug = Slugs.slugify(name);
                Tag tag = tagRepository.findBySlug(slug).orElseGet(() -> tagRepository.save(new Tag(name, slug)));
                tags.add(tag);
            }
        }
        article.setTags(tags);

        List<ImageRef> gallery = new ArrayList<>();
        if (request.gallery() != null) {
            for (ArticleDtos.ImageInput image : request.gallery()) {
                if (image != null && image.url() != null && !image.url().isBlank()) {
                    gallery.add(new ImageRef(image.url().trim(), image.caption()));
                }
            }
        }
        article.setGallery(gallery);

        ArticleStatus status = parseStatus(request.status());
        article.setStatus(status);
        if (status == ArticleStatus.SCHEDULED) {
            article.setScheduledAt(request.scheduledAt());
            article.setPublishedAt(request.scheduledAt() == null ? LocalDateTime.now() : request.scheduledAt());
        } else if (status == ArticleStatus.PUBLISHED) {
            article.setScheduledAt(null);
            if (article.getPublishedAt() == null) {
                article.setPublishedAt(LocalDateTime.now());
            }
        }
    }

    private ArticleStatus parseStatus(String value) {
        if (value == null || value.isBlank()) return ArticleStatus.DRAFT;
        try {
            return ArticleStatus.valueOf(value.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            return ArticleStatus.DRAFT;
        }
    }

    private int readingTime(String html) {
        if (html == null) return 1;
        String text = html.replaceAll("<[^>]+>", " ").trim();
        if (text.isEmpty()) return 1;
        return Math.max(1, Math.round(text.split("\\s+").length / 200f));
    }

    private Sort sortOf(String sort) {
        if ("oldest".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Direction.ASC, "publishedAt");
        }
        if ("popular".equalsIgnoreCase(sort)) {
            return Sort.by(Sort.Direction.DESC, "views");
        }
        return Sort.by(Sort.Direction.DESC, "publishedAt");
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public ArticleDtos.Summary toSummary(Article article) {
        return new ArticleDtos.Summary(
                article.getId(), article.getSlug(), article.getTitle(), article.getTitleEn(),
                article.getExcerpt(), article.getExcerptEn(), article.getImageUrl(), article.getImageAlt(),
                CategoryService.toDto(article.getCategory(), 0),
                authorOf(article), tagsOf(article), article.getPublishedAt(), article.getUpdatedAt(),
                article.getReadingTime(), article.getViews(), article.isFeatured(), article.isBreaking(),
                article.isSponsored(), article.getStatus().name(), article.getVideoUrl(),
                article.getSeoTitle(), article.getSeoDescription(), galleryOf(article), 0
        );
    }

    private ArticleDtos.Detail toDetail(Article article, List<ArticleDtos.Summary> related,
                                        ArticleDtos.ArticleRef previous, ArticleDtos.ArticleRef next) {
        return new ArticleDtos.Detail(
                article.getId(), article.getSlug(), article.getTitle(), article.getTitleEn(),
                article.getExcerpt(), article.getExcerptEn(), article.getContent(), article.getContentEn(),
                article.getImageUrl(), article.getImageAlt(), article.getVideoUrl(),
                CategoryService.toDto(article.getCategory(), 0), authorOf(article), tagsOf(article),
                galleryOf(article), article.getPublishedAt(), article.getUpdatedAt(), article.getReadingTime(),
                article.getViews(), article.isFeatured(), article.isBreaking(), article.isSponsored(),
                article.getStatus().name(), article.getSeoTitle(), article.getSeoDescription(),
                commentRepository.countByArticleIdAndApprovedTrue(article.getId()),
                related, previous, next
        );
    }

    private ArticleDtos.AuthorDto authorOf(Article article) {
        User author = article.getAuthor();
        return author == null ? null : new ArticleDtos.AuthorDto(author.getId(), author.getName(), author.getAvatarUrl());
    }

    private List<ArticleDtos.TagDto> tagsOf(Article article) {
        return article.getTags().stream()
                .map(tag -> new ArticleDtos.TagDto(tag.getId(), tag.getName(), tag.getSlug()))
                .toList();
    }

    public static List<ArticleDtos.ImageDto> galleryOf(Article article) {
        List<ArticleDtos.ImageDto> images = new ArrayList<>();
        long index = 1;
        for (ImageRef image : article.getGallery()) {
            images.add(new ArticleDtos.ImageDto(index++, image.getUrl(), image.getCaption()));
        }
        return images;
    }

    public Optional<Article> findBySlug(String slug) {
        return articleRepository.findBySlug(slug);
    }

    public static String primaryRole(User user) {
        return user.getRoles().stream().map(Role::getName).findFirst().orElse("CONTRIBUTOR");
    }
}
