package com.hardalive.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class ArticleDtos {

    private ArticleDtos() {
    }

    public record CategoryDto(Long id, String name, String nameEn, String slug, String description,
                              String imageUrl, int sortOrder, long articleCount) {
    }

    public record AuthorDto(Long id, String name, String avatarUrl) {
    }

    public record TagDto(Long id, String name, String slug) {
    }

    public record ImageDto(Long id, String url, String caption) {
    }

    public record Summary(
            Long id, String slug, String title, String titleEn, String excerpt, String excerptEn,
            String imageUrl, String imageAlt, CategoryDto category, AuthorDto author, List<TagDto> tags,
            LocalDateTime publishedAt, LocalDateTime updatedAt, int readingTime, long views,
            boolean featured, boolean breaking, boolean sponsored, String status, String videoUrl,
            String seoTitle, String seoDescription, List<ImageDto> gallery, long commentCount
    ) {
    }

    public record Detail(
            Long id, String slug, String title, String titleEn, String excerpt, String excerptEn,
            String content, String contentEn, String imageUrl, String imageAlt, String videoUrl,
            CategoryDto category, AuthorDto author, List<TagDto> tags, List<ImageDto> gallery,
            LocalDateTime publishedAt, LocalDateTime updatedAt, int readingTime, long views,
            boolean featured, boolean breaking, boolean sponsored, String status,
            String seoTitle, String seoDescription, long commentCount,
            List<Summary> related, ArticleRef previous, ArticleRef next
    ) {
    }

    public record ArticleRef(String slug, String title) {
    }

    public record ImageInput(String url, String caption) {
    }

    public record Request(
            @NotBlank(message = "शीर्षक आवश्यक है")
            @Size(min = 5, max = 250, message = "शीर्षक 5 से 250 अक्षरों के बीच हो")
            String title,
            String titleEn,
            String slug,
            @NotBlank(message = "संक्षेप आवश्यक है")
            @Size(max = 500, message = "संक्षेप 500 अक्षरों से कम हो")
            String excerpt,
            String excerptEn,
            @NotBlank(message = "सामग्री आवश्यक है")
            @Size(min = 20, message = "सामग्री कम से कम 20 अक्षरों की हो")
            String content,
            String contentEn,
            @NotNull(message = "श्रेणी आवश्यक है")
            Long categoryId,
            String imageUrl,
            String imageAlt,
            String videoUrl,
            List<String> tags,
            List<ImageInput> gallery,
            String seoTitle,
            String seoDescription,
            String status,
            LocalDateTime scheduledAt,
            boolean featured,
            boolean breaking,
            boolean sponsored
    ) {
    }

    public record StatusRequest(@NotBlank String status) {
    }
}
