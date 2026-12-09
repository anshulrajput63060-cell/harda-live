package com.hardalive.service;

import com.hardalive.common.ApiException;
import com.hardalive.common.PageResponse;
import com.hardalive.domain.AppointmentEnquiry;
import com.hardalive.domain.Category;
import com.hardalive.domain.Comment;
import com.hardalive.domain.ContactEnquiry;
import com.hardalive.domain.Doctor;
import com.hardalive.domain.EnquiryStatus;
import com.hardalive.domain.NewsSubmission;
import com.hardalive.domain.NewsletterSubscriber;
import com.hardalive.domain.Article;
import com.hardalive.dto.AdminDtos;
import com.hardalive.dto.CommunityDtos;
import com.hardalive.repo.AppointmentEnquiryRepository;
import com.hardalive.repo.ArticleRepository;
import com.hardalive.repo.CategoryRepository;
import com.hardalive.repo.CommentRepository;
import com.hardalive.repo.ContactEnquiryRepository;
import com.hardalive.repo.DoctorRepository;
import com.hardalive.repo.NewsSubmissionRepository;
import com.hardalive.repo.NewsletterSubscriberRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class CommunityService {

    private final ContactEnquiryRepository contactRepository;
    private final NewsSubmissionRepository submissionRepository;
    private final AppointmentEnquiryRepository appointmentRepository;
    private final NewsletterSubscriberRepository newsletterRepository;
    private final CommentRepository commentRepository;
    private final ArticleRepository articleRepository;
    private final DoctorRepository doctorRepository;
    private final CategoryRepository categoryRepository;

    public CommunityService(ContactEnquiryRepository contactRepository,
                            NewsSubmissionRepository submissionRepository,
                            AppointmentEnquiryRepository appointmentRepository,
                            NewsletterSubscriberRepository newsletterRepository,
                            CommentRepository commentRepository,
                            ArticleRepository articleRepository,
                            DoctorRepository doctorRepository,
                            CategoryRepository categoryRepository) {
        this.contactRepository = contactRepository;
        this.submissionRepository = submissionRepository;
        this.appointmentRepository = appointmentRepository;
        this.newsletterRepository = newsletterRepository;
        this.commentRepository = commentRepository;
        this.articleRepository = articleRepository;
        this.doctorRepository = doctorRepository;
        this.categoryRepository = categoryRepository;
    }

    /* ------------------------------ Public submissions ------------------------------ */

    @Transactional
    public void contact(CommunityDtos.ContactRequest request) {
        ContactEnquiry enquiry = new ContactEnquiry();
        enquiry.setName(request.name().trim());
        enquiry.setEmail(request.email().trim().toLowerCase(Locale.ROOT));
        enquiry.setPhone(request.phone());
        enquiry.setSubject(request.subject());
        enquiry.setMessage(request.message());
        contactRepository.save(enquiry);
    }

    @Transactional
    public void submitNews(CommunityDtos.SubmissionRequest request) {
        NewsSubmission submission = new NewsSubmission();
        submission.setTitle(request.title().trim());
        submission.setLocation(request.location());
        submission.setSubmitterName(request.submitterName().trim());
        submission.setSubmitterPhone(request.submitterPhone().trim());
        submission.setSubmitterEmail(request.submitterEmail());
        submission.setContent(request.content());
        submission.setImageUrl(request.imageUrl());
        if (request.categoryId() != null) {
            submission.setCategoryName(categoryRepository.findById(request.categoryId())
                    .map(Category::getName).orElse(null));
        }
        submissionRepository.save(submission);
    }

    @Transactional
    public void appointment(CommunityDtos.AppointmentRequest request) {
        Doctor doctor = doctorRepository.findById(request.doctorId())
                .filter(Doctor::isPublished)
                .orElseThrow(() -> ApiException.badRequest("डॉक्टर उपलब्ध नहीं है"));
        AppointmentEnquiry enquiry = new AppointmentEnquiry();
        enquiry.setDoctor(doctor);
        enquiry.setPatientName(request.patientName().trim());
        enquiry.setPhone(request.phone().trim());
        enquiry.setEmail(request.email());
        enquiry.setPreferredDate(request.preferredDate());
        enquiry.setMessage(request.message());
        appointmentRepository.save(enquiry);
    }

    @Transactional
    public void subscribe(CommunityDtos.NewsletterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        NewsletterSubscriber subscriber = newsletterRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            NewsletterSubscriber created = new NewsletterSubscriber();
            created.setEmail(email);
            return created;
        });
        subscriber.setActive(true);
        newsletterRepository.save(subscriber);
    }

    /* ------------------------------ Comments ------------------------------ */

    @Transactional(readOnly = true)
    public List<AdminDtos.CommentDto> approvedComments(Long articleId) {
        return commentRepository.findByArticleIdAndApprovedTrueOrderByCreatedAtDesc(articleId).stream()
                .map(this::commentDto).toList();
    }

    @Transactional
    public AdminDtos.CommentDto addComment(Long articleId, CommunityDtos.CommentRequest request) {
        Article article = articleRepository.findById(articleId)
                .filter(item -> item.getStatus() == com.hardalive.domain.ArticleStatus.PUBLISHED)
                .orElseThrow(() -> ApiException.notFound("खबर नहीं मिली"));
        Comment comment = new Comment();
        comment.setArticle(article);
        comment.setAuthorName(request.authorName().trim());
        comment.setContent(request.content().trim());
        comment.setApproved(false);
        return commentDto(commentRepository.save(comment));
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.CommentDto> allComments() {
        return commentRepository.findTop200ByOrderByCreatedAtDesc().stream().map(this::commentDto).toList();
    }

    @Transactional
    public void approveComment(Long id) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("टिप्पणी नहीं मिली"));
        comment.setApproved(true);
        commentRepository.save(comment);
    }

    @Transactional
    public void deleteComment(Long id) {
        commentRepository.deleteById(id);
    }

    /* ------------------------------ Admin enquiries ------------------------------ */

    @Transactional(readOnly = true)
    public List<AdminDtos.EnquiryDto> enquiries(String type) {
        String kind = type == null ? "CONTACT" : type.toUpperCase(Locale.ROOT);
        return switch (kind) {
            case "SUBMISSION" -> submissionRepository.findAllByOrderByCreatedAtDesc().stream()
                    .map(this::submissionDto).toList();
            case "APPOINTMENT" -> appointmentRepository.findAllByOrderByCreatedAtDesc().stream()
                    .map(this::appointmentDto).toList();
            default -> contactRepository.findAllByOrderByCreatedAtDesc().stream()
                    .map(this::contactDto).toList();
        };
    }

    @Transactional
    public void updateEnquiry(String type, Long id, AdminDtos.StatusUpdate update) {
        EnquiryStatus status = "RESOLVED".equalsIgnoreCase(update.status())
                ? EnquiryStatus.RESOLVED : EnquiryStatus.PENDING;
        switch (type == null ? "CONTACT" : type.toUpperCase(Locale.ROOT)) {
            case "SUBMISSION" -> submissionRepository.findById(id).ifPresent(item -> {
                item.setStatus(status);
                item.setInternalNote(update.internalNote());
                submissionRepository.save(item);
            });
            case "APPOINTMENT" -> appointmentRepository.findById(id).ifPresent(item -> {
                item.setStatus(status);
                item.setInternalNote(update.internalNote());
                appointmentRepository.save(item);
            });
            default -> contactRepository.findById(id).ifPresent(item -> {
                item.setStatus(status);
                item.setInternalNote(update.internalNote());
                contactRepository.save(item);
            });
        }
    }

    @Transactional(readOnly = true)
    public AdminDtos.NewsletterStats newsletterStats() {
        return new AdminDtos.NewsletterStats(newsletterRepository.countByActiveTrue());
    }

    /* ------------------------------ Mappers ------------------------------ */

    private AdminDtos.CommentDto commentDto(Comment comment) {
        Article article = comment.getArticle();
        return new AdminDtos.CommentDto(comment.getId(), comment.getAuthorName(), comment.getContent(),
                comment.getCreatedAt(), comment.isApproved(),
                article == null ? null : article.getId(),
                article == null ? null : article.getTitle(),
                article == null ? null : article.getSlug());
    }

    private AdminDtos.EnquiryDto contactDto(ContactEnquiry enquiry) {
        return new AdminDtos.EnquiryDto(enquiry.getId(), enquiry.getName(), enquiry.getEmail(),
                enquiry.getPhone(), enquiry.getSubject(), enquiry.getMessage(), enquiry.getStatus().name(),
                enquiry.getInternalNote(), enquiry.getCreatedAt(), "CONTACT");
    }

    private AdminDtos.EnquiryDto submissionDto(NewsSubmission submission) {
        return new AdminDtos.EnquiryDto(submission.getId(), submission.getSubmitterName(),
                submission.getSubmitterEmail(), submission.getSubmitterPhone(),
                "खबर सबमिशन: " + submission.getTitle() + " (" + submission.getLocation() + ")",
                submission.getContent(), submission.getStatus().name(), submission.getInternalNote(),
                submission.getCreatedAt(), "SUBMISSION");
    }

    private AdminDtos.EnquiryDto appointmentDto(AppointmentEnquiry enquiry) {
        Doctor doctor = enquiry.getDoctor();
        return new AdminDtos.EnquiryDto(enquiry.getId(), enquiry.getPatientName(), enquiry.getEmail(),
                enquiry.getPhone(), "अपॉइंटमेंट: " + (doctor == null ? "—" : doctor.getName()),
                enquiry.getMessage(), enquiry.getStatus().name(), enquiry.getInternalNote(),
                enquiry.getCreatedAt(), "APPOINTMENT");
    }
}
