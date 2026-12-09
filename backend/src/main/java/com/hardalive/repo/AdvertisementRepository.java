package com.hardalive.repo;

import com.hardalive.domain.AdPosition;
import com.hardalive.domain.Advertisement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface AdvertisementRepository extends JpaRepository<Advertisement, Long> {
    List<Advertisement> findAllByOrderByCreatedAtDesc();

    List<Advertisement> findByActiveTrueAndPositionOrderByCreatedAtDesc(AdPosition position);

    List<Advertisement> findByActiveTrueAndStartAtBeforeAndEndAtAfter(LocalDateTime start, LocalDateTime end);
}
