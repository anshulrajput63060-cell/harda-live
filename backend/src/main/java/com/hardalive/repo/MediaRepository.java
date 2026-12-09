package com.hardalive.repo;

import com.hardalive.domain.Media;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MediaRepository extends JpaRepository<Media, Long> {
    List<Media> findAllByOrderByCreatedAtDesc();

    List<Media> findByFileNameContainingIgnoreCaseOrderByCreatedAtDesc(String fileName);
}
