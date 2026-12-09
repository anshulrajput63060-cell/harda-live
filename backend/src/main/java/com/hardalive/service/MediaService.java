package com.hardalive.service;

import com.hardalive.common.ApiException;
import com.hardalive.domain.Media;
import com.hardalive.dto.AdminDtos;
import com.hardalive.repo.MediaRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class MediaService {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"
    );
    private static final long MAX_BYTES = 5L * 1024 * 1024;

    private final MediaRepository mediaRepository;
    private final String uploadDirectory;
    private final String publicBaseUrl;

    public MediaService(MediaRepository mediaRepository,
                        @Value("${app.uploads.directory:./uploads}") String uploadDirectory,
                        @Value("${app.uploads.public-base-url:/uploads}") String publicBaseUrl) {
        this.mediaRepository = mediaRepository;
        this.uploadDirectory = uploadDirectory;
        this.publicBaseUrl = publicBaseUrl.endsWith("/") ? publicBaseUrl.substring(0, publicBaseUrl.length() - 1) : publicBaseUrl;
    }

    @Transactional(readOnly = true)
    public List<AdminDtos.MediaDto> list(String search) {
        List<Media> items = (search == null || search.isBlank())
                ? mediaRepository.findAllByOrderByCreatedAtDesc()
                : mediaRepository.findByFileNameContainingIgnoreCaseOrderByCreatedAtDesc(search.trim());
        return items.stream().map(this::toDto).toList();
    }

    @Transactional
    public AdminDtos.MediaDto store(MultipartFile file, String altText) {
        if (file == null || file.isEmpty()) {
            throw ApiException.badRequest("फ़ाइल चुनें");
        }
        if (file.getSize() > MAX_BYTES) {
            throw ApiException.badRequest("फ़ाइल 5MB से छोटी होनी चाहिए");
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        if (!ALLOWED_TYPES.contains(contentType)) {
            throw ApiException.badRequest("केवल JPG, PNG, WebP, AVIF या GIF छवियाँ स्वीकार्य हैं");
        }
        String original = file.getOriginalFilename() == null ? "image" : file.getOriginalFilename();
        String clean = original.replaceAll("[^A-Za-z0-9._-]", "_");
        String stored = UUID.randomUUID().toString().substring(0, 12) + "-" + clean;

        try {
            Path directory = Paths.get(uploadDirectory).toAbsolutePath().normalize();
            Files.createDirectories(directory);
            Path target = directory.resolve(stored).normalize();
            if (!target.startsWith(directory)) {
                throw ApiException.badRequest("अमान्य फ़ाइल नाम");
            }
            try (InputStream input = file.getInputStream()) {
                Files.copy(input, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new ApiException(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR, "फ़ाइल सहेजी नहीं जा सकी");
        }

        Media media = new Media();
        media.setUrl(publicBaseUrl + "/" + stored);
        media.setPublicId(stored);
        media.setFileName(original);
        media.setContentType(contentType);
        media.setSizeBytes(file.getSize());
        media.setAltText(altText);
        return toDto(mediaRepository.save(media));
    }

    @Transactional
    public void delete(Long id) {
        Media media = mediaRepository.findById(id).orElseThrow(() -> ApiException.notFound("मीडिया नहीं मिला"));
        try {
            String publicId = media.getPublicId();
            if (publicId != null) {
                Path target = Paths.get(uploadDirectory).toAbsolutePath().normalize().resolve(publicId).normalize();
                Files.deleteIfExists(target);
            }
        } catch (IOException ignored) {
            // Database record is still removed; orphan file is harmless.
        }
        mediaRepository.delete(media);
    }

    private AdminDtos.MediaDto toDto(Media media) {
        return new AdminDtos.MediaDto(media.getId(), media.getUrl(), media.getFileName(),
                media.getContentType(), media.getSizeBytes(), media.getAltText(),
                media.getCreatedAt() == null ? LocalDateTime.now() : media.getCreatedAt());
    }
}
