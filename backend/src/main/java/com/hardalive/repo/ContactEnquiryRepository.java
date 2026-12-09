package com.hardalive.repo;

import com.hardalive.domain.ContactEnquiry;
import com.hardalive.domain.EnquiryStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContactEnquiryRepository extends JpaRepository<ContactEnquiry, Long> {
    List<ContactEnquiry> findAllByOrderByCreatedAtDesc();

    long countByStatus(EnquiryStatus status);
}
