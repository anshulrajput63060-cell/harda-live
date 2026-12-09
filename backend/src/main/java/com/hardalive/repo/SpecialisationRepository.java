package com.hardalive.repo;

import com.hardalive.domain.Specialisation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SpecialisationRepository extends JpaRepository<Specialisation, Long> {
    Optional<Specialisation> findBySlug(String slug);

    List<Specialisation> findAllByOrderByNameAsc();

    boolean existsBySlug(String slug);
}
