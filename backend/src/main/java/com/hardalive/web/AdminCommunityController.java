package com.hardalive.web;

import com.hardalive.common.ApiResponse;
import com.hardalive.dto.AdminDtos;
import com.hardalive.service.AdminService;
import com.hardalive.service.CommunityService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','EDITOR')")
public class AdminCommunityController {

    private final AdminService adminService;
    private final CommunityService communityService;

    public AdminCommunityController(AdminService adminService, CommunityService communityService) {
        this.adminService = adminService;
        this.communityService = communityService;
    }

    @GetMapping("/dashboard")
    public ApiResponse<AdminDtos.DashboardDto> dashboard() {
        return ApiResponse.ok(adminService.dashboard());
    }

    @GetMapping("/enquiries")
    public ApiResponse<List<AdminDtos.EnquiryDto>> enquiries(@RequestParam(defaultValue = "CONTACT") String type) {
        return ApiResponse.ok(communityService.enquiries(type));
    }

    @PatchMapping("/enquiries/{type}/{id}")
    public ApiResponse<Void> updateEnquiry(@PathVariable String type, @PathVariable Long id,
                                           @RequestBody AdminDtos.StatusUpdate update) {
        communityService.updateEnquiry(type, id, update);
        return ApiResponse.message("पूछताछ अपडेट हुई");
    }

    @GetMapping("/comments")
    public ApiResponse<List<AdminDtos.CommentDto>> comments() {
        return ApiResponse.ok(communityService.allComments());
    }

    @PatchMapping("/comments/{id}/approve")
    public ApiResponse<Void> approve(@PathVariable Long id) {
        communityService.approveComment(id);
        return ApiResponse.message("टिप्पणी स्वीकृत हुई");
    }

    @DeleteMapping("/comments/{id}")
    public ApiResponse<Void> deleteComment(@PathVariable Long id) {
        communityService.deleteComment(id);
        return ApiResponse.message("टिप्पणी हटाई गई");
    }

    @GetMapping("/newsletter/stats")
    public ApiResponse<AdminDtos.NewsletterStats> newsletterStats() {
        return ApiResponse.ok(adminService.newsletterStats());
    }
}
