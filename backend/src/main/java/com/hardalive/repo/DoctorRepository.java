package com.hardalive.repo;

import com.hardalive.domain.Doctor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findBySlugAndPublishedTrue(String slug);

    Optional<Doctor> findBySlug(String slug);

    boolean existsBySlug(String slug);

    List<Doctor> findByPublishedTrueAndVerifiedTrueOrderByIdAsc(Pageable pageable);

    long countByPublishedTrue();

    long countByVerifiedFalse();

    @Query("""
            select d from Doctor d
            where d.published = true
              and (:specialisationSlug is null or d.specialisation.slug = :specialisationSlug)
              and (:q is null or lower(d.name) like lower(concat('%', :q, '%'))
                              or lower(d.qualification) like lower(concat('%', :q, '%')))
            """)
    Page<Doctor> findPublic(@Param("specialisationSlug") String specialisationSlug,
                            @Param("q") String q,
                            Pageable pageable);

    Page<Doctor> findAllByOrderByCreatedAtDesc(Pageable pageable);
}
