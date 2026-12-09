package com.hardalive.dto;

import java.util.List;

public record HomeDto(
        List<ArticleDtos.Summary> breaking,
        List<ArticleDtos.Summary> featured,
        List<ArticleDtos.Summary> latest,
        List<ArticleDtos.Summary> trending,
        List<ArticleDtos.Summary> popular,
        List<ArticleDtos.CategoryDto> categories,
        List<EventDtos.EventDto> events,
        List<DoctorDtos.DoctorDto> doctors,
        List<ArticleDtos.ImageDto> gallery,
        List<ArticleDtos.Summary> videos,
        List<ArticleDtos.Summary> announcements,
        List<AdminDtos.AdDto> ads,
        AdminDtos.SettingsDto settings
) {
}
