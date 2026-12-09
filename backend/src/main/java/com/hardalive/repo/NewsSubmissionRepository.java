package com.hardalive.repo;

import com.hardalive.domain.EnquiryStatus;
import com.hardalive.domain.NewsSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NewsSubmissionRepository extends JpaRepository<NewsSubmission, Long> {
    List<NewsSubmission> findAllByOrderByCreatedAtDesc();

    long countByStatus(EnquiryStatus status);
}
