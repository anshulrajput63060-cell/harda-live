package com.hardalive.service;

import com.hardalive.common.ApiException;
import com.hardalive.common.RoleName;
import com.hardalive.domain.ArticleStatus;
import com.hardalive.domain.AuditLog;
import com.hardalive.domain.EnquiryStatus;
import com.hardalive.domain.Role;
import com.hardalive.domain.User;
import com.hardalive.dto.AdminDtos;
import com.hardalive.dto.ArticleDtos;
import com.hardalive.repo.AppointmentEnquiryRepository;
import com.hardalive.repo.ArticleRepository;
import com.hardalive.repo.AuditLogRepository;
import com.hardalive.repo.CommentRepository;
import com.hardalive.repo.ContactEnquiryRepository;
import com.hardalive.repo.NewsSubmissionRepository;
import com.hardalive.repo.NewsletterSubscriberRepository;
import com.hardalive.repo.PageViewRepository;
import com.hardalive.repo.RoleRepository;
import com.hardalive.repo.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final ArticleRepository articleRepository;
    private final CommentRepository commentRepository;
    private final ContactEnquiryRepository contactRepository;
    private final NewsSubmissionRepository submissionRepository;
    private final AppointmentEnquiryRepository appointmentRepository;
    private final NewsletterSubscriberRepository newsletterRepository;
    private final PageViewRepository pageViewRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final ArticleService articleService;

    public AdminService(UserRepository userRepository, RoleRepository roleRepository,
                        ArticleRepository articleRepository, CommentRepository commentRepository,
                        ContactEnquiryRepository contactRepository, NewsSubmissionRepository submissionRepository,
                        AppointmentEnquiryRepository appointmentRepository,
                        NewsletterSubscriberRepository newsletterRepository,
                        PageViewRepository pageViewRepository, AuditLogRepository auditLogRepository,
                        PasswordEncoder passwordEncoder, ArticleService articleService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.articleRepository = articleRepository;
        this.commentRepository = commentRepository;
        this.contactRepository = contactRepository;
        this.submissionRepository = submissionRepository;
        this.appointmentRepository = appointmentRepository;
        this.newsletterRepository = newsletterRepository;
        this.pageViewRepository = pageViewRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
        this.articleService = articleService;
    }

    @Transactional
    public AdminDtos.DashboardDto dashboard() {
        List<ArticleDtos.Summary> mostViewed = articleRepository
                .findTop5ByStatusOrderByViewsDesc(ArticleStatus.PUBLISHED)
                .stream().map(articleService::toSummary).toList();

        List<AdminDtos.Activity> activities = auditLogRepository
                .findAllByOrderByCreatedAtDesc(PageRequest.of(0, 10)).stream()
                .map(log -> new AdminDtos.Activity(log.getId(), log.getAction(),
                        log.getActor() == null ? "सिस्टम" : log.getActor(), log.getCreatedAt()))
                .toList();

        List<AdminDtos.TrafficPoint> traffic = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd MMM", Locale.forLanguageTag("hi-IN"));
        for (int daysAgo = 13; daysAgo >= 0; daysAgo--) {
            LocalDate day = LocalDate.now().minusDays(daysAgo);
            long count = pageViewRepository.countByCreatedAtBetween(day.atStartOfDay(), day.plusDays(1).atStartOfDay());
            traffic.add(new AdminDtos.TrafficPoint(day.format(formatter), count));
        }

        Map<String, Long> categoryCounts = articleRepository.countByCategory().stream()
                .collect(Collectors.toMap(row -> (String) row[0], row -> ((Number) row[1]).longValue()));

        return new AdminDtos.DashboardDto(
                articleRepository.countByStatus(ArticleStatus.PUBLISHED),
                articleRepository.countByStatus(ArticleStatus.DRAFT),
                articleRepository.sumViews(),
                userRepository.count(),
                submissionRepository.countByStatus(EnquiryStatus.PENDING),
                contactRepository.countByStatus(EnquiryStatus.PENDING),
                appointmentRepository.countByStatus(EnquiryStatus.PENDING),
                commentRepository.countByApprovedFalse(),
                mostViewed,
                activities,
                traffic,
                categoryCounts.entrySet().stream()
                        .map(entry -> new AdminDtos.CategoryCount(entry.getKey(), entry.getValue()))
                        .toList()
        );
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.UserDto> users() {
        return userRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(0, 200)).stream()
                .map(this::userDto).toList();
    }

    @Transactional
    public AdminDtos.UserDto createUser(AdminDtos.UserRequest request) {
        if (request.password() == null || request.password().length() < 8) {
            throw ApiException.badRequest("पासवर्ड कम से कम 8 अक्षरों का हो");
        }
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("यह ईमेल पहले से पंजीकृत है");
        }
        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setActive(request.active());
        user.setRoles(new HashSet<>(List.of(resolveRole(request.role()))));
        return userDto(userRepository.save(user));
    }

    @Transactional
    public AdminDtos.UserDto updateUser(Long id, AdminDtos.UserRequest request) {
        User user = userRepository.findById(id).orElseThrow(() -> ApiException.notFound("उपयोगकर्ता नहीं मिला"));
        user.setName(request.name().trim());
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (!email.equalsIgnoreCase(user.getEmail()) && userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("यह ईमेल पहले से पंजीकृत है");
        }
        user.setEmail(email);
        user.setActive(request.active());
        if (request.password() != null && !request.password().isBlank()) {
            if (request.password().length() < 8) {
                throw ApiException.badRequest("पासवर्ड कम से कम 8 अक्षरों का हो");
            }
            user.setPassword(passwordEncoder.encode(request.password()));
        }
        user.setRoles(new HashSet<>(List.of(resolveRole(request.role()))));
        return userDto(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id, String currentEmail) {
        User user = userRepository.findById(id).orElseThrow(() -> ApiException.notFound("उपयोगकर्ता नहीं मिला"));
        if (user.getEmail().equalsIgnoreCase(currentEmail)) {
            throw ApiException.badRequest("आप अपना ही खाता नहीं हटा सकते");
        }
        userRepository.delete(user);
    }

    @Transactional
    public void audit(String action, String actor, String entityType, Long entityId, String ip) {
        auditLogRepository.save(new AuditLog(action, actor, entityType, entityId, ip));
    }

    private Role resolveRole(String name) {
        String normalized = name == null ? RoleName.CONTRIBUTOR.name() : name.trim().toUpperCase(Locale.ROOT);
        RoleName.valueOf(normalized);
        return roleRepository.findByName(normalized)
                .orElseThrow(() -> ApiException.badRequest("भूमिका उपलब्ध नहीं है"));
    }

    private AdminDtos.UserDto userDto(User user) {
        return new AdminDtos.UserDto(user.getId(), user.getName(), user.getEmail(),
                com.hardalive.security.CurrentUser.primaryRole(user), user.isActive(), user.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public AdminDtos.NewsletterStats newsletterStats() {
        return new AdminDtos.NewsletterStats(newsletterRepository.countByActiveTrue());
    }
}
