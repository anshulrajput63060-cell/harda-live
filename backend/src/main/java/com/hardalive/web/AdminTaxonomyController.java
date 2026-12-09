package com.hardalive.web;

import com.hardalive.common.ApiResponse;
import com.hardalive.dto.AdminDtos;
import com.hardalive.dto.ArticleDtos;
import com.hardalive.service.AdService;
import com.hardalive.service.CategoryService;
import com.hardalive.service.MediaService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','EDITOR')")
public class AdminTaxonomyController {

    private final CategoryService categoryService;
    private final MediaService mediaService;
    private final AdService adService;

    public AdminTaxonomyController(CategoryService categoryService, MediaService mediaService, AdService adService) {
        this.categoryService = categoryService;
        this.mediaService = mediaService;
        this.adService = adService;
    }

    /* ------------------------------- Categories ------------------------------- */

    @GetMapping("/categories")
    public ApiResponse<List<ArticleDtos.CategoryDto>> categories() {
        return ApiResponse.ok(categoryService.list());
    }

    @PostMapping("/categories")
    public ApiResponse<ArticleDtos.CategoryDto> createCategory(@Valid @RequestBody AdminDtos.CategoryRequest request) {
        return ApiResponse.ok(categoryService.create(request), "श्रेणी जोड़ी गई");
    }

    @PutMapping("/categories/{id}")
    public ApiResponse<ArticleDtos.CategoryDto> updateCategory(@PathVariable Long id,
                                                               @Valid @RequestBody AdminDtos.CategoryRequest request) {
        return ApiResponse.ok(categoryService.update(id, request), "श्रेणी अपडेट हुई");
    }

    @DeleteMapping("/categories/{id}")
    public ApiResponse<Void> deleteCategory(@PathVariable Long id) {
        categoryService.delete(id);
        return ApiResponse.message("श्रेणी हटाई गई");
    }

    /* ---------------------------------- Media --------------------------------- */

    @GetMapping("/media")
    public ApiResponse<List<AdminDtos.MediaDto>> media(@RequestParam(required = false) String q) {
        return ApiResponse.ok(mediaService.list(q));
    }

    @PostMapping("/media/upload")
    public ApiResponse<AdminDtos.MediaDto> upload(@RequestParam("file") MultipartFile file,
                                                  @RequestParam(value = "altText", required = false) String altText) {
        return ApiResponse.ok(mediaService.store(file, altText), "मीडिया अपलोड हो गया");
    }

    @DeleteMapping("/media/{id}")
    public ApiResponse<Void> deleteMedia(@PathVariable Long id) {
        mediaService.delete(id);
        return ApiResponse.message("मीडिया हटा दिया गया");
    }

    /* ----------------------------------- Ads ---------------------------------- */

    @GetMapping("/ads")
    public ApiResponse<List<AdminDtos.AdDto>> ads() {
        return ApiResponse.ok(adService.listAdmin());
    }

    @PostMapping("/ads")
    public ApiResponse<AdminDtos.AdDto> createAd(@Valid @RequestBody AdminDtos.AdRequest request) {
        return ApiResponse.ok(adService.create(request), "विज्ञापन जोड़ा गया");
    }

    @PutMapping("/ads/{id}")
    public ApiResponse<AdminDtos.AdDto> updateAd(@PathVariable Long id,
                                                 @Valid @RequestBody AdminDtos.AdRequest request) {
        return ApiResponse.ok(adService.update(id, request), "विज्ञापन अपडेट हुआ");
    }

    @PatchMapping("/ads/{id}/active")
    public ApiResponse<Void> toggleAd(@PathVariable Long id, @RequestBody AdminDtos.ActiveRequest request) {
        adService.toggle(id, request.active());
        return ApiResponse.message("स्थिति बदली गई");
    }

    @DeleteMapping("/ads/{id}")
    public ApiResponse<Void> deleteAd(@PathVariable Long id) {
        adService.delete(id);
        return ApiResponse.message("विज्ञापन हटाया गया");
    }
}
