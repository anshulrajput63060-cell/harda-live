package com.hardalive.web;

import com.hardalive.common.ApiResponse;
import com.hardalive.common.PageResponse;
import com.hardalive.dto.AdminDtos;
import com.hardalive.dto.ArticleDtos;
import com.hardalive.dto.CommunityDtos;
import com.hardalive.dto.DoctorDtos;
import com.hardalive.dto.EventDtos;
import com.hardalive.dto.HomeDto;
import com.hardalive.repo.SpecialisationRepository;
import com.hardalive.service.AdService;
import com.hardalive.service.ArticleService;
import com.hardalive.service.CategoryService;
import com.hardalive.service.DoctorService;
import com.hardalive.service.EventService;
import com.hardalive.service.HomeService;
import com.hardalive.service.SettingsService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicContentController {

    private final ArticleService articleService;
    private final CategoryService categoryService;
    private final EventService eventService;
    private final DoctorService doctorService;
    private final HomeService homeService;
    private final AdService adService;
    private final SettingsService settingsService;
    private final SpecialisationRepository specialisationRepository;

    public PublicContentController(ArticleService articleService, CategoryService categoryService,
                                   EventService eventService, DoctorService doctorService,
                                   HomeService homeService, AdService adService,
                                   SettingsService settingsService,
                                   SpecialisationRepository specialisationRepository) {
        this.articleService = articleService;
        this.categoryService = categoryService;
        this.eventService = eventService;
        this.doctorService = doctorService;
        this.homeService = homeService;
        this.adService = adService;
        this.settingsService = settingsService;
        this.specialisationRepository = specialisationRepository;
    }

    @GetMapping("/home")
    public ApiResponse<HomeDto> home() {
        return ApiResponse.ok(homeService.home());
    }

    @GetMapping("/articles")
    public ApiResponse<PageResponse<ArticleDtos.Summary>> articles(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size,
            @RequestParam(defaultValue = "latest") String sort,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String ids) {
        return ApiResponse.ok(articleService.listPublic(page, size, sort, category, q, ids));
    }

    @GetMapping("/articles/breaking")
    public ApiResponse<List<ArticleDtos.Summary>> breaking(@RequestParam(defaultValue = "6") int limit) {
        return ApiResponse.ok(articleService.breaking(limit));
    }

    @GetMapping("/articles/{slug}")
    public ApiResponse<ArticleDtos.Detail> article(@PathVariable String slug, HttpServletRequest request) {
        return ApiResponse.ok(articleService.detail(slug, request.getRemoteAddr()));
    }

    @GetMapping("/categories")
    public ApiResponse<List<ArticleDtos.CategoryDto>> categories() {
        return ApiResponse.ok(categoryService.list());
    }

    @GetMapping("/events")
    public ApiResponse<PageResponse<EventDtos.EventDto>> events(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size,
            @RequestParam(defaultValue = "upcoming") String status,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String q) {
        return ApiResponse.ok(eventService.listPublic(page, size, status, type, q));
    }

    @GetMapping("/events/{slug}")
    public ApiResponse<EventDtos.EventDto> event(@PathVariable String slug) {
        return ApiResponse.ok(eventService.publicDetail(slug));
    }

    @GetMapping("/doctors")
    public ApiResponse<PageResponse<DoctorDtos.DoctorDto>> doctors(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size,
            @RequestParam(required = false) String specialisation,
            @RequestParam(required = false) String q) {
        return ApiResponse.ok(doctorService.listPublic(page, size, specialisation, q));
    }

    @GetMapping("/doctors/{slug}")
    public ApiResponse<DoctorDtos.DoctorDto> doctor(@PathVariable String slug) {
        return ApiResponse.ok(doctorService.publicDetail(slug));
    }

    @GetMapping("/specialisations")
    public ApiResponse<List<DoctorDtos.SpecialisationDto>> specialisations() {
        return ApiResponse.ok(specialisationRepository.findAllByOrderByNameAsc().stream()
                .map(item -> new DoctorDtos.SpecialisationDto(item.getId(), item.getName(), item.getSlug()))
                .toList());
    }

    @GetMapping("/ads")
    public ApiResponse<List<AdminDtos.AdDto>> ads() {
        return ApiResponse.ok(adService.listPublic());
    }

    @GetMapping("/settings")
    public ApiResponse<AdminDtos.SettingsDto> settings() {
        return ApiResponse.ok(settingsService.get());
    }

    @GetMapping("/search")
    public ApiResponse<CommunityDtos.SearchResults> search(@RequestParam(required = false) String q) {
        return ApiResponse.ok(homeService.search(q));
    }
}
