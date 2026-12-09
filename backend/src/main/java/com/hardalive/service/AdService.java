package com.hardalive.service;

import com.hardalive.common.ApiException;
import com.hardalive.domain.AdPosition;
import com.hardalive.domain.Advertisement;
import com.hardalive.dto.AdminDtos;
import com.hardalive.repo.AdvertisementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdService {

    private final AdvertisementRepository repository;

    public AdService(AdvertisementRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.AdDto> listAdmin() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.AdDto> listPublic() {
        return repository.findAllByOrderByCreatedAtDesc().stream()
                .filter(Advertisement::isActive)
                .filter(ad -> ad.getStartAt() == null && ad.getEndAt() == null
                        || ad.getStartAt() != null && !ad.getStartAt().isAfter(java.time.LocalDateTime.now())
                        || ad.getEndAt() != null && ad.getEndAt().isAfter(java.time.LocalDateTime.now()))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public AdminDtos.AdDto create(AdminDtos.AdRequest request) {
        Advertisement ad = new Advertisement();
        apply(ad, request);
        return toDto(repository.save(ad));
    }

    @Transactional
    public AdminDtos.AdDto update(Long id, AdminDtos.AdRequest request) {
        Advertisement ad = repository.findById(id).orElseThrow(() -> ApiException.notFound("विज्ञापन नहीं मिला"));
        apply(ad, request);
        return toDto(repository.save(ad));
    }

    @Transactional
    public void toggle(Long id, boolean active) {
        Advertisement ad = repository.findById(id).orElseThrow(() -> ApiException.notFound("विज्ञापन नहीं मिला"));
        ad.setActive(active);
        repository.save(ad);
    }

    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }

    private void apply(Advertisement ad, AdminDtos.AdRequest request) {
        ad.setTitle(request.title().trim());
        ad.setImageUrl(request.imageUrl().trim());
        ad.setTargetUrl(request.targetUrl().trim());
        ad.setPosition(request.position() == null ? AdPosition.SIDEBAR : request.position());
        ad.setSponsor(request.sponsor());
        ad.setStartAt(request.startAt());
        ad.setEndAt(request.endAt());
        ad.setActive(request.active());
    }

    public AdminDtos.AdDto toDto(Advertisement ad) {
        return new AdminDtos.AdDto(ad.getId(), ad.getTitle(), ad.getImageUrl(), ad.getTargetUrl(),
                ad.getPosition().name(), ad.getSponsor(), ad.isActive(), ad.getImpressions(), ad.getClicks(),
                ad.getStartAt(), ad.getEndAt());
    }
}
