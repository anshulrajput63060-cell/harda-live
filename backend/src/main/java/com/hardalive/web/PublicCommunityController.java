package com.hardalive.web;

import com.hardalive.common.ApiResponse;
import com.hardalive.dto.AdminDtos;
import com.hardalive.dto.CommunityDtos;
import com.hardalive.service.CommunityService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicCommunityController {

    private final CommunityService communityService;

    public PublicCommunityController(CommunityService communityService) {
        this.communityService = communityService;
    }

    @PostMapping("/contact")
    public ApiResponse<Void> contact(@Valid @RequestBody CommunityDtos.ContactRequest request) {
        communityService.contact(request);
        return ApiResponse.message("आपका संदेश प्राप्त हो गया");
    }

    @PostMapping("/submissions")
    public ApiResponse<Void> submitNews(@Valid @RequestBody CommunityDtos.SubmissionRequest request) {
        communityService.submitNews(request);
        return ApiResponse.message("खबर सबमिशन प्राप्त हुआ");
    }

    @PostMapping("/appointments")
    public ApiResponse<Void> appointment(@Valid @RequestBody CommunityDtos.AppointmentRequest request) {
        communityService.appointment(request);
        return ApiResponse.message("अपॉइंटमेंट अनुरोध भेज दिया गया");
    }

    @PostMapping("/newsletter")
    public ApiResponse<Void> newsletter(@Valid @RequestBody CommunityDtos.NewsletterRequest request) {
        communityService.subscribe(request);
        return ApiResponse.message("सब्सक्रिप्शन सफल");
    }

    @GetMapping("/articles/{id}/comments")
    public ApiResponse<List<AdminDtos.CommentDto>> comments(@PathVariable Long id) {
        return ApiResponse.ok(communityService.approvedComments(id));
    }

    @PostMapping("/articles/{id}/comments")
    public ApiResponse<AdminDtos.CommentDto> addComment(@PathVariable Long id,
                                                        @Valid @RequestBody CommunityDtos.CommentRequest request) {
        return ApiResponse.ok(communityService.addComment(id, request), "टिप्पणी मॉडरेशन के लिए भेजी गई");
    }
}
