package com.hardalive.repo;

import com.hardalive.domain.PageView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface PageViewRepository extends JpaRepository<PageView, Long> {
    long countByCreatedAtAfter(LocalDateTime after);

    long countByCreatedAtBetween(LocalDateTime from, LocalDateTime to);

    @Query("select p.createdAt, count(p) from PageView p where p.createdAt >= :from group by p.createdAt")
    List<Object[]> rawTraffic(@Param("from") LocalDateTime from);
}
