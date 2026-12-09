package com.hardalive.service;

import com.hardalive.common.ApiException;
import com.hardalive.domain.User;
import com.hardalive.dto.AuthDtos;
import com.hardalive.repo.UserRepository;
import com.hardalive.security.CurrentUser;
import com.hardalive.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        if (!user.isActive() || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadCredentialsException("Invalid credentials");
        }
        return new AuthDtos.AuthResponse(jwtService.generate(user), summary(user));
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserSummary me() {
        User user = userRepository.findById(CurrentUser.require().getId())
                .orElseThrow(() -> ApiException.notFound("उपयोगकर्ता नहीं मिला"));
        return summary(user);
    }

    public static AuthDtos.UserSummary summary(User user) {
        return new AuthDtos.UserSummary(user.getId(), user.getName(), user.getEmail(),
                CurrentUser.primaryRole(user), user.getAvatarUrl());
    }
}
