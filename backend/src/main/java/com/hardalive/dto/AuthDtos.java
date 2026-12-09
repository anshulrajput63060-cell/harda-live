package com.hardalive.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(
            @NotBlank(message = "ईमेल आवश्यक है")
            @Email(message = "मान्य ईमेल दर्ज करें")
            String email,

            @NotBlank(message = "पासवर्ड आवश्यक है")
            @Size(min = 6, message = "पासवर्ड कम से कम 6 अक्षरों का हो")
            String password
    ) {
    }

    public record UserSummary(Long id, String name, String email, String role, String avatarUrl) {
    }

    public record AuthResponse(String token, UserSummary user) {
    }
}
