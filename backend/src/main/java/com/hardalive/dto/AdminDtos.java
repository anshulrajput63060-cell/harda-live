package com.hardalive.dto;

import com.hardalive.domain.AdPosition;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public final class AdminDtos {

    private AdminDtos() {
    }

    public record MediaDto(Long id, String url, String fileName, String contentType, Long sizeBytes,
                           String altText, LocalDateTime createdAt) {
    }

    public record AdDto(Long id, String title, String imageUrl, String targetUrl, String position,
                        String sponsor, boolean active, long impressions, long clicks,
                        LocalDateTime startAt, LocalDateTime endAt) {
    }

    public record AdRequest(
            @NotBlank String title,
            @NotBlank String imageUrl,
            @NotBlank String targetUrl,
            AdPosition position,
            String sponsor,
            LocalDateTime startAt,
            LocalDateTime endAt,
            boolean active
    ) {
    }

    public record ActiveRequest(boolean active) {
    }

    public record UserDto(Long id, String name, String email, String role, boolean active, LocalDateTime createdAt) {
    }

    public record UserRequest(
            @NotBlank(message = "नाम आवश्यक है") String name,
            @NotBlank(message = "ईमेल आवश्यक है")
            @Email(message = "मान्य ईमेल दर्ज करें") String email,
            @Size(min = 8, max = 72, message = "पासवर्ड 8 से 72 अक्षरों का हो") String password,
            @NotBlank(message = "भूमिका आवश्यक है") String role,
            boolean active
    ) {
    }

    public record SettingsDto(
            String siteName, String siteNameEn, String tagline, String logoUrl, String faviconUrl,
            String contactEmail, String contactPhone, String address, String facebookUrl,
            String twitterUrl, String instagramUrl, String youtubeUrl, String whatsappNumber,
            String footerText, String seoTitle, String seoDescription, String mapEmbedUrl
    ) {
    }

    public record CommentDto(Long id, String authorName, String content, LocalDateTime createdAt,
                             boolean approved, Long articleId, String articleTitle, String articleSlug) {
    }

    public record EnquiryDto(Long id, String name, String email, String phone, String subject,
                             String message, String status, String internalNote, LocalDateTime createdAt,
                             String type) {
    }

    public record StatusUpdate(String status, String internalNote) {
    }

    public record CategoryCount(String name, long count) {
    }

    public record TrafficPoint(String date, long views) {
    }

    public record Activity(Long id, String action, String actor, LocalDateTime at) {
    }

    public record DashboardDto(
            long publishedArticles,
            long draftArticles,
            long totalViews,
            long totalUsers,
            long pendingSubmissions,
            long contactEnquiries,
            long appointmentEnquiries,
            long pendingComments,
            List<ArticleDtos.Summary> mostViewed,
            List<Activity> recentActivities,
            List<TrafficPoint> traffic,
            List<CategoryCount> categoryBreakdown
    ) {
    }

    public record CategoryRequest(
            @NotBlank(message = "श्रेणी का नाम आवश्यक है") String name,
            String nameEn,
            String slug,
            String description,
            String imageUrl,
            Integer sortOrder
    ) {
    }

    public record NewsletterStats(long activeSubscribers) {
    }

    public record NotificationDto(Long id, String title, String message, String url, String level,
                                  boolean read, LocalDateTime createdAt) {
    }
}
