package com.hardalive.web;

import com.hardalive.common.ApiResponse;
import com.hardalive.common.PageResponse;
import com.hardalive.dto.ArticleDtos;
import com.hardalive.security.CurrentUser;
import com.hardalive.service.AdminService;
import com.hardalive.service.ArticleService;
import jakarta.servlet.http.HttpServletRequest;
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

@RestController
@RequestMapping("/api/admin/articles")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','EDITOR','REPORTER','CONTRIBUTOR')")
public class AdminArticleController {

    private final ArticleService articleService;
    private final AdminService adminService;

    public AdminArticleController(ArticleService articleService, AdminService adminService) {
        this.articleService = articleService;
        this.adminService = adminService;
    }

    @GetMapping
    public ApiResponse<PageResponse<ArticleDtos.Summary>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q) {
        return ApiResponse.ok(articleService.listAdmin(page, size, status, q));
    }

    @GetMapping("/{id}")
    public ApiResponse<ArticleDtos.Detail> get(@PathVariable Long id) {
        return ApiResponse.ok(articleService.adminDetail(id));
    }

    @PostMapping
    public ApiResponse<ArticleDtos.Summary> create(@Valid @RequestBody ArticleDtos.Request request,
                                                   HttpServletRequest http) {
        ArticleDtos.Summary created = articleService.create(request);
        adminService.audit("खबर बनाई: " + created.title(), CurrentUser.require().getEmail(),
                "ARTICLE", created.id(), http.getRemoteAddr());
        return ApiResponse.ok(created, "खबर सहेजी गई");
    }

    @PutMapping("/{id}")
    public ApiResponse<ArticleDtos.Summary> update(@PathVariable Long id,
                                                   @Valid @RequestBody ArticleDtos.Request request,
                                                   HttpServletRequest http) {
        ArticleDtos.Summary updated = articleService.update(id, request);
        adminService.audit("खबर अपडेट की: " + updated.title(), CurrentUser.require().getEmail(),
                "ARTICLE", id, http.getRemoteAddr());
        return ApiResponse.ok(updated, "खबर अपडेट हो गई");
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<ArticleDtos.Summary> status(@PathVariable Long id,
                                                   @Valid @RequestBody ArticleDtos.StatusRequest request,
                                                   HttpServletRequest http) {
        ArticleDtos.Summary updated = articleService.updateStatus(id, request.status());
        adminService.audit("खबर की स्थिति बदली: " + request.status(), CurrentUser.require().getEmail(),
                "ARTICLE", id, http.getRemoteAddr());
        return ApiResponse.ok(updated, "स्थिति अपडेट हो गई");
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','EDITOR')")
    public ApiResponse<Void> delete(@PathVariable Long id, HttpServletRequest http) {
        articleService.delete(id);
        adminService.audit("खबर हटाई (ID " + id + ")", CurrentUser.require().getEmail(),
                "ARTICLE", id, http.getRemoteAddr());
        return ApiResponse.message("खबर हटा दी गई");
    }
}
