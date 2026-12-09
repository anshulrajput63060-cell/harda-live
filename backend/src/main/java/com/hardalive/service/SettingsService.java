package com.hardalive.service;

import com.hardalive.domain.SiteSettings;
import com.hardalive.dto.AdminDtos;
import com.hardalive.repo.SiteSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {

    private final SiteSettingsRepository repository;

    public SettingsService(SiteSettingsRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public SiteSettings entity() {
        return repository.findFirstByOrderByIdAsc().orElseGet(() -> {
            SiteSettings settings = new SiteSettings();
            settings.setTagline("हरदा की हर खबर, आपकी आवाज़");
            settings.setContactEmail("sampark@hardalive.in");
            settings.setContactPhone("+91 75700 11223");
            settings.setAddress("प्रेस कॉलोनी, हरदा, मध्य प्रदेश — 461331");
            settings.setFooterText("हरदा लाइव हरदा जिले का स्वतंत्र स्थानीय समाचार मंच है।");
            settings.setSeoTitle("हरदा लाइव — हरदा की हर खबर, आपकी आवाज़");
            settings.setSeoDescription("हरदा जिले की स्थानीय खबरें, इवेंट्स, खेल और सत्यापित डॉक्टर जानकारी।");
            settings.setMapEmbedUrl("https://www.openstreetmap.org/export/embed.html?bbox=77.05%2C22.30%2C77.13%2C22.36&layer=mapnik&marker=22.3317%2C77.0900");
            return repository.save(settings);
        });
    }

    @Transactional(readOnly = true)
    public AdminDtos.SettingsDto get() {
        return toDto(entity());
    }

    @Transactional
    public AdminDtos.SettingsDto update(AdminDtos.SettingsDto dto) {
        SiteSettings settings = entity();
        if (dto.siteName() != null && !dto.siteName().isBlank()) settings.setSiteName(dto.siteName().trim());
        if (dto.siteNameEn() != null && !dto.siteNameEn().isBlank()) settings.setSiteNameEn(dto.siteNameEn().trim());
        settings.setTagline(dto.tagline());
        settings.setLogoUrl(dto.logoUrl());
        settings.setFaviconUrl(dto.faviconUrl());
        settings.setContactEmail(dto.contactEmail());
        settings.setContactPhone(dto.contactPhone());
        settings.setAddress(dto.address());
        settings.setFacebookUrl(dto.facebookUrl());
        settings.setTwitterUrl(dto.twitterUrl());
        settings.setInstagramUrl(dto.instagramUrl());
        settings.setYoutubeUrl(dto.youtubeUrl());
        settings.setWhatsappNumber(dto.whatsappNumber());
        settings.setFooterText(dto.footerText());
        settings.setSeoTitle(dto.seoTitle());
        settings.setSeoDescription(dto.seoDescription());
        settings.setMapEmbedUrl(dto.mapEmbedUrl());
        return toDto(repository.save(settings));
    }

    public static AdminDtos.SettingsDto toDto(SiteSettings settings) {
        return new AdminDtos.SettingsDto(
                settings.getSiteName(), settings.getSiteNameEn(), settings.getTagline(),
                settings.getLogoUrl(), settings.getFaviconUrl(), settings.getContactEmail(),
                settings.getContactPhone(), settings.getAddress(), settings.getFacebookUrl(),
                settings.getTwitterUrl(), settings.getInstagramUrl(), settings.getYoutubeUrl(),
                settings.getWhatsappNumber(), settings.getFooterText(), settings.getSeoTitle(),
                settings.getSeoDescription(), settings.getMapEmbedUrl()
        );
    }
}
