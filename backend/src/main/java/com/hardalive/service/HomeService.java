package com.hardalive.service;

import com.hardalive.domain.ArticleStatus;
import com.hardalive.dto.AdminDtos;
import com.hardalive.dto.ArticleDtos;
import com.hardalive.dto.CommunityDtos;
import com.hardalive.dto.DoctorDtos;
import com.hardalive.dto.EventDtos;
import com.hardalive.dto.HomeDto;
import com.hardalive.repo.ArticleRepository;
import com.hardalive.repo.DoctorRepository;
import com.hardalive.repo.EventRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class HomeService {

    private final ArticleService articleService;
    private final ArticleRepository articleRepository;
    private final CategoryService categoryService;
    private final DoctorService doctorService;
    private final DoctorRepository doctorRepository;
    private final EventService eventService;
    private final EventRepository eventRepository;
    private final AdService adService;
    private final SettingsService settingsService;

    public HomeService(ArticleService articleService, ArticleRepository articleRepository,
                       CategoryService categoryService, DoctorService doctorService,
                       DoctorRepository doctorRepository, EventService eventService,
                       EventRepository eventRepository, AdService adService, SettingsService settingsService) {
        this.articleService = articleService;
        this.articleRepository = articleRepository;
        this.categoryService = categoryService;
        this.doctorService = doctorService;
        this.doctorRepository = doctorRepository;
        this.eventService = eventService;
        this.eventRepository = eventRepository;
        this.adService = adService;
        this.settingsService = settingsService;
    }

    @Transactional(readOnly = true)
    public HomeDto home() {
        LocalDateTime now = LocalDateTime.now();
        List<ArticleDtos.Summary> latest = articleRepository.findPublic(
                        ArticleStatus.PUBLISHED, now, null, null,
                        PageRequest.of(0, 12, org.springframework.data.domain.Sort.by(
                                org.springframework.data.domain.Sort.Direction.DESC, "publishedAt")))
                .getContent().stream().map(articleService::toSummary).toList();

        List<ArticleDtos.Summary> featured = articleRepository
                .findByStatusAndPublishedAtBeforeAndFeaturedTrueOrderByPublishedAtDesc(
                        ArticleStatus.PUBLISHED, now, PageRequest.of(0, 5))
                .stream().map(articleService::toSummary).toList();

        List<ArticleDtos.Summary> breaking = articleService.breaking(6);
        List<ArticleDtos.Summary> trending = articleRepository.findTop8ByStatusOrderByViewsDesc(ArticleStatus.PUBLISHED)
                .stream().map(articleService::toSummary).toList();
        List<ArticleDtos.Summary> popular = articleRepository.findTop5ByStatusOrderByViewsDesc(ArticleStatus.PUBLISHED)
                .stream().map(articleService::toSummary).toList();

        List<ArticleDtos.Summary> announcements = articleRepository
                .findByStatusAndPublishedAtBeforeAndCategorySlugOrderByPublishedAtDesc(
                        ArticleStatus.PUBLISHED, now, "announcements", PageRequest.of(0, 4))
                .stream().map(articleService::toSummary).toList();

        List<ArticleDtos.Summary> videos = articleRepository
                .findByStatusAndPublishedAtBeforeAndVideoUrlIsNotNullOrderByPublishedAtDesc(
                        ArticleStatus.PUBLISHED, now, PageRequest.of(0, 3))
                .stream().map(articleService::toSummary).toList();

        List<EventDtos.EventDto> events = eventService.upcoming(3);
        List<DoctorDtos.DoctorDto> doctors = doctorService.verified(4);
        List<AdminDtos.AdDto> ads = adService.listPublic();

        Map<String, ArticleDtos.ImageDto> galleryMap = new LinkedHashMap<>();
        long imageId = 1;
        for (ArticleDtos.Summary summary : concat(featured, latest)) {
            if (summary.imageUrl() != null && !summary.imageUrl().isBlank()) {
                galleryMap.putIfAbsent(summary.imageUrl(),
                        new ArticleDtos.ImageDto(imageId++, summary.imageUrl(), summary.title()));
            }
            if (galleryMap.size() >= 6) break;
        }

        return new HomeDto(
                breaking,
                featured.isEmpty() ? latest.stream().limit(5).toList() : featured,
                latest,
                trending,
                popular,
                categoryService.list(),
                events,
                doctors,
                new ArrayList<>(galleryMap.values()),
                videos,
                announcements,
                ads,
                settingsService.get()
        );
    }

    @Transactional(readOnly = true)
    public CommunityDtos.SearchResults search(String query) {
        LocalDateTime now = LocalDateTime.now();
        String q = query == null ? "" : query.trim();
        if (q.isEmpty()) {
            return new CommunityDtos.SearchResults(List.of(), List.of(), List.of(), 0);
        }
        List<ArticleDtos.Summary> articles = articleRepository
                .findPublic(ArticleStatus.PUBLISHED, now, null, q,
                        PageRequest.of(0, 10, org.springframework.data.domain.Sort.by(
                                org.springframework.data.domain.Sort.Direction.DESC, "publishedAt")))
                .getContent().stream().map(articleService::toSummary).toList();
        List<EventDtos.EventDto> events = eventService.listPublic(0, 6, "upcoming", null, q).content();
        List<DoctorDtos.DoctorDto> doctors = doctorService.listPublic(0, 6, null, q).content();
        return new CommunityDtos.SearchResults(articles, events, doctors,
                articles.size() + events.size() + doctors.size());
    }

    @Transactional(readOnly = true)
    public List<EventDtos.EventDto> sportsEvents() {
        return eventRepository.findByPublishedTrueAndTypeAndStartAtAfterOrderByStartAtAsc(
                        com.hardalive.domain.EventType.SPORTS, LocalDateTime.now(), PageRequest.of(0, 6))
                .stream().map(eventService::toDto).toList();
    }

    private List<ArticleDtos.Summary> concat(List<ArticleDtos.Summary> first, List<ArticleDtos.Summary> second) {
        List<ArticleDtos.Summary> all = new ArrayList<>(first);
        all.addAll(second);
        return all;
    }
}
