package com.hardalive.dto;

import com.hardalive.domain.EventType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public final class EventDtos {

    private EventDtos() {
    }

    public record EventDto(
            Long id, String slug, String title, String description, String content,
            String imageUrl, String location, String venue, LocalDateTime startAt, LocalDateTime endAt,
            EventType type, boolean featured, boolean published, String videoUrl,
            List<ArticleDtos.ImageDto> gallery
    ) {
    }

    public record Request(
            @NotBlank(message = "शीर्षक आवश्यक है") String title,
            @NotBlank(message = "विवरण आवश्यक है") String description,
            String content,
            String imageUrl,
            String location,
            String venue,
            @NotNull(message = "प्रारंभ समय आवश्यक है") LocalDateTime startAt,
            LocalDateTime endAt,
            EventType type,
            boolean featured,
            boolean published,
            String videoUrl,
            List<ArticleDtos.ImageInput> gallery
    ) {
    }
}
