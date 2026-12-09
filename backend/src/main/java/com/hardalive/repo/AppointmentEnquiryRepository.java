package com.hardalive.repo;

import com.hardalive.domain.AppointmentEnquiry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppointmentEnquiryRepository extends JpaRepository<AppointmentEnquiry, Long> {
    List<AppointmentEnquiry> findAllByOrderByCreatedAtDesc();

    long countByStatus(com.hardalive.domain.EnquiryStatus status);
}
