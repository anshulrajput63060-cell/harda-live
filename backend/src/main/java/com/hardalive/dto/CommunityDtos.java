package com.hardalive.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public final class CommunityDtos {

    private CommunityDtos() {
    }

    public record ContactRequest(
            @NotBlank(message = "नाम आवश्यक है") @Size(max = 120) String name,
            @NotBlank(message = "ईमेल आवश्यक है") @Email(message = "मान्य ईमेल दर्ज करें") String email,
            @Size(max = 20, message = "फ़ोन नंबर बहुत लंबा है") String phone,
            @Size(max = 180) String subject,
            @NotBlank(message = "संदेश आवश्यक है") @Size(min = 10, max = 2000, message = "संदेश 10 से 2000 अक्षरों का हो") String message
    ) {
    }

    public record SubmissionRequest(
            @NotBlank(message = "शीर्षक आवश्यक है") @Size(min = 8, max = 220) String title,
            Long categoryId,
            @NotBlank(message = "स्थान आवश्यक है") @Size(max = 200) String location,
            @NotBlank(message = "नाम आवश्यक है") @Size(max = 120) String submitterName,
            @NotBlank(message = "फ़ोन आवश्यक है") @Size(min = 8, max = 20) String submitterPhone,
            @Email(message = "मान्य ईमेल दर्ज करें") String submitterEmail,
            @NotBlank(message = "खबर का विवरण आवश्यक है") @Size(min = 40, max = 5000) String content,
            String imageUrl
    ) {
    }

    public record AppointmentRequest(
            @NotNull(message = "डॉक्टर आवश्यक है") Long doctorId,
            @NotBlank(message = "मरीज़ का नाम आवश्यक है") @Size(max = 120) String patientName,
            @NotBlank(message = "फ़ोन नंबर आवश्यक है") @Size(min = 8, max = 20) String phone,
            @Email(message = "मान्य ईमेल दर्ज करें") String email,
            LocalDate preferredDate,
            @Size(max = 1000) String message
    ) {
    }

    public record CommentRequest(
            @NotBlank(message = "नाम आवश्यक है") @Size(min = 2, max = 100) String authorName,
            @NotBlank(message = "टिप्पणी आवश्यक है") @Size(min = 5, max = 1000) String content
    ) {
    }

    public record NewsletterRequest(
            @NotBlank(message = "ईमेल आवश्यक है") @Email(message = "मान्य ईमेल दर्ज करें") String email
    ) {
    }

    public record SearchResults(List<ArticleDtos.Summary> articles, List<EventDtos.EventDto> events,
                                List<DoctorDtos.DoctorDto> doctors, int total) {
    }
}
