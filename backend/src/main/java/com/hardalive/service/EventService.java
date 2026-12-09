package com.hardalive.service;

import com.hardalive.common.ApiException;
import com.hardalive.common.PageResponse;
import com.hardalive.common.Slugs;
import com.hardalive.domain.Event;
import com.hardalive.domain.EventType;
import com.hardalive.domain.ImageRef;
import com.hardalive.dto.ArticleDtos;
import com.hardalive.dto.EventDtos;
import com.hardalive.repo.EventRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class EventService {

    private final EventRepository eventRepository;

    public EventService(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<EventDtos.EventDto> listPublic(int page, int size, String status, String type, String q) {
        boolean upcoming = !"past".equalsIgnoreCase(status);
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 60),
                upcoming ? Sort.by(Sort.Direction.ASC, "startAt") : Sort.by(Sort.Direction.DESC, "startAt"));
        Page<Event> result = eventRepository.findPublic(parseType(type), blankToNull(q), upcoming,
                LocalDateTime.now(), pageable);
        return PageResponse.of(result, this::toDto);
    }

    @Transactional(readOnly = true)
    public EventDtos.EventDto publicDetail(String slug) {
        return toDto(eventRepository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> ApiException.notFound("कार्यक्रम नहीं मिला")));
    }

    @Transactional(readOnly = true)
    public List<EventDtos.EventDto> upcoming(int limit) {
        return eventRepository.findByPublishedTrueAndStartAtAfterOrderByStartAtAsc(
                        LocalDateTime.now(), PageRequest.of(0, limit))
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<EventDtos.EventDto> upcomingSports(int limit) {
        return eventRepository.findByPublishedTrueAndTypeAndStartAtAfterOrderByStartAtAsc(
                        EventType.SPORTS, LocalDateTime.now(), PageRequest.of(0, limit))
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<EventDtos.EventDto> listAdmin(int page, int size) {
        return PageResponse.of(eventRepository.findAllByOrderByStartAtDesc(
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100))), this::toDto);
    }

    @Transactional
    public EventDtos.EventDto create(EventDtos.Request request) {
        Event event = new Event();
        apply(event, request, true);
        return toDto(eventRepository.save(event));
    }

    @Transactional
    public EventDtos.EventDto update(Long id, EventDtos.Request request) {
        Event event = eventRepository.findById(id).orElseThrow(() -> ApiException.notFound("कार्यक्रम नहीं मिला"));
        apply(event, request, false);
        return toDto(eventRepository.save(event));
    }

    @Transactional
    public void delete(Long id) {
        Event event = eventRepository.findById(id).orElseThrow(() -> ApiException.notFound("कार्यक्रम नहीं मिला"));
        eventRepository.delete(event);
    }

    private void apply(Event event, EventDtos.Request request, boolean isNew) {
        event.setTitle(request.title().trim());
        event.setDescription(request.description().trim());
        event.setContent(request.content());
        event.setImageUrl(request.imageUrl());
        event.setLocation(request.location());
        event.setVenue(request.venue());
        event.setStartAt(request.startAt());
        event.setEndAt(request.endAt());
        event.setType(request.type() == null ? EventType.COMMUNITY : request.type());
        event.setFeatured(request.featured());
        event.setPublished(request.published());
        event.setVideoUrl(request.videoUrl());
        List<ImageRef> gallery = new ArrayList<>();
        if (request.gallery() != null) {
            request.gallery().stream()
                    .filter(image -> image != null && image.url() != null && !image.url().isBlank())
                    .forEach(image -> gallery.add(new ImageRef(image.url(), image.caption())));
        }
        event.setGallery(gallery);
        if (isNew) {
            event.setSlug(Slugs.unique(Slugs.slugify(request.title()), eventRepository::existsBySlug));
        }
    }

    private EventType parseType(String type) {
        if (type == null || type.isBlank()) return null;
        try {
            return EventType.valueOf(type.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public EventDtos.EventDto toDto(Event event) {
        List<ArticleDtos.ImageDto> gallery = new ArrayList<>();
        long index = 1;
        for (ImageRef image : event.getGallery()) {
            gallery.add(new ArticleDtos.ImageDto(index++, image.getUrl(), image.getCaption()));
        }
        return new EventDtos.EventDto(event.getId(), event.getSlug(), event.getTitle(), event.getDescription(),
                event.getContent(), event.getImageUrl(), event.getLocation(), event.getVenue(),
                event.getStartAt(), event.getEndAt(), event.getType(), event.isFeatured(),
                event.isPublished(), event.getVideoUrl(), gallery);
    }
}
