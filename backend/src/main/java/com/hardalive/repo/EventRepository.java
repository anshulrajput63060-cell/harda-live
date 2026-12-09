package com.hardalive.repo;

import com.hardalive.domain.Event;
import com.hardalive.domain.EventType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface EventRepository extends JpaRepository<Event, Long> {
    Optional<Event> findBySlugAndPublishedTrue(String slug);

    Optional<Event> findBySlug(String slug);

    boolean existsBySlug(String slug);

    List<Event> findByPublishedTrueAndStartAtAfterOrderByStartAtAsc(LocalDateTime now, Pageable pageable);

    List<Event> findByPublishedTrueAndTypeAndStartAtAfterOrderByStartAtAsc(EventType type, LocalDateTime now, Pageable pageable);

    Page<Event> findAllByOrderByStartAtDesc(Pageable pageable);

    @Query("""
            select e from Event e
            where e.published = true
              and (:type is null or e.type = :type)
              and (:q is null or lower(e.title) like lower(concat('%', :q, '%'))
                              or lower(e.description) like lower(concat('%', :q, '%')))
              and (:upcoming = false or e.startAt >= :now)
              and (:upcoming = true or e.startAt < :now)
            """)
    Page<Event> findPublic(@Param("type") EventType type,
                           @Param("q") String q,
                           @Param("upcoming") boolean upcoming,
                           @Param("now") LocalDateTime now,
                           Pageable pageable);
}
