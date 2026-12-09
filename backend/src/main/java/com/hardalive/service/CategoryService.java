package com.hardalive.service;

import com.hardalive.common.ApiException;
import com.hardalive.common.Slugs;
import com.hardalive.domain.Category;
import com.hardalive.dto.AdminDtos;
import com.hardalive.dto.ArticleDtos;
import com.hardalive.repo.ArticleRepository;
import com.hardalive.repo.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ArticleRepository articleRepository;

    public CategoryService(CategoryRepository categoryRepository, ArticleRepository articleRepository) {
        this.categoryRepository = categoryRepository;
        this.articleRepository = articleRepository;
    }

    @Transactional(readOnly = true)
    public List<ArticleDtos.CategoryDto> list() {
        Map<String, Long> counts = new HashMap<>();
        for (Object[] row : articleRepository.countByCategory()) {
            counts.put((String) row[0], ((Number) row[1]).longValue());
        }
        return categoryRepository.findAllByOrderBySortOrderAscNameAsc().stream()
                .map(category -> toDto(category, counts.getOrDefault(category.getName(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public Category require(Long id) {
        return categoryRepository.findById(id).orElseThrow(() -> ApiException.badRequest("श्रेणी नहीं मिली"));
    }

    @Transactional
    public ArticleDtos.CategoryDto create(AdminDtos.CategoryRequest request) {
        String slug = Slugs.unique(
                request.slug() != null && !request.slug().isBlank() ? Slugs.slugify(request.slug()) : Slugs.slugify(request.name()),
                categoryRepository::existsBySlug);
        Category category = new Category();
        category.setName(request.name().trim());
        category.setNameEn(request.nameEn());
        category.setSlug(slug);
        category.setDescription(request.description());
        category.setImageUrl(request.imageUrl());
        category.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        return toDto(categoryRepository.save(category), 0);
    }

    @Transactional
    public ArticleDtos.CategoryDto update(Long id, AdminDtos.CategoryRequest request) {
        Category category = require(id);
        category.setName(request.name().trim());
        category.setNameEn(request.nameEn());
        if (request.slug() != null && !request.slug().isBlank()) {
            category.setSlug(Slugs.slugify(request.slug()));
        }
        category.setDescription(request.description());
        category.setImageUrl(request.imageUrl());
        if (request.sortOrder() != null) category.setSortOrder(request.sortOrder());
        return toDto(categoryRepository.save(category), articleRepository.countByCategoryId(id));
    }

    @Transactional
    public void delete(Long id) {
        Category category = require(id);
        if (articleRepository.countByCategoryId(id) > 0) {
            throw ApiException.conflict("इस श्रेणी में खबरें मौजूद हैं — पहले उन्हें दूसरी श्रेणी में ले जाएँ");
        }
        categoryRepository.delete(category);
    }

    public static ArticleDtos.CategoryDto toDto(Category category, long count) {
        if (category == null) return null;
        return new ArticleDtos.CategoryDto(category.getId(), category.getName(), category.getNameEn(),
                category.getSlug(), category.getDescription(), category.getImageUrl(),
                category.getSortOrder(), count);
    }
}
