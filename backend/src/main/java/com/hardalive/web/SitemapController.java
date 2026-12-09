package com.hardalive.web;

import com.hardalive.domain.ArticleStatus;
import com.hardalive.repo.ArticleRepository;
import com.hardalive.repo.CategoryRepository;
import com.hardalive.repo.DoctorRepository;
import com.hardalive.repo.EventRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/public")
public class SitemapController {

    private final ArticleRepository articleRepository;
    private final CategoryRepository categoryRepository;
    private final EventRepository eventRepository;
    private final DoctorRepository doctorRepository;
    private final String siteUrl;

    public SitemapController(ArticleRepository articleRepository, CategoryRepository categoryRepository,
                             EventRepository eventRepository, DoctorRepository doctorRepository,
                             @Value("${app.site.url:http://localhost:5173}") String siteUrl) {
        this.articleRepository = articleRepository;
        this.categoryRepository = categoryRepository;
        this.eventRepository = eventRepository;
        this.doctorRepository = doctorRepository;
        this.siteUrl = siteUrl.endsWith("/") ? siteUrl.substring(0, siteUrl.length() - 1) : siteUrl;
    }

    @GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    @Transactional(readOnly = true)
    public ResponseEntity<String> sitemap() {
        StringBuilder xml = new StringBuilder();
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        xml.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");

        for (String path : List.of("", "/news", "/activities", "/sports", "/doctors", "/about", "/contact",
                "/faq", "/advertise", "/submit-news", "/privacy", "/terms", "/disclaimer", "/dmca")) {
            appendUrl(xml, path, null, "weekly", "0.7");
        }

        categoryRepository.findAllByOrderBySortOrderAscNameAsc()
                .forEach(category -> appendUrl(xml, "/category/" + category.getSlug(), null, "daily", "0.8"));

        articleRepository.findPublic(ArticleStatus.PUBLISHED, LocalDateTime.now(), null, null,
                        PageRequest.of(0, 500, org.springframework.data.domain.Sort.by(
                                org.springframework.data.domain.Sort.Direction.DESC, "publishedAt")))
                .getContent()
                .forEach(article -> appendUrl(xml, "/news/" + article.getSlug(),
                        article.getUpdatedAt(), "weekly", "0.9"));

        eventRepository.findAll().stream().filter(com.hardalive.domain.Event::isPublished)
                .forEach(event -> appendUrl(xml, "/activities/" + event.getSlug(), null, "weekly", "0.6"));

        doctorRepository.findAll().stream().filter(com.hardalive.domain.Doctor::isPublished)
                .forEach(doctor -> appendUrl(xml, "/doctors/" + doctor.getSlug(), null, "monthly", "0.5"));

        xml.append("</urlset>");
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_XML)
                .body(xml.toString());
    }

    private void appendUrl(StringBuilder xml, String path, LocalDateTime lastModified,
                           String changefreq, String priority) {
        xml.append("  <url><loc>").append(escape(siteUrl + path)).append("</loc>");
        if (lastModified != null) {
            xml.append("<lastmod>").append(lastModified.toLocalDate()).append("</lastmod>");
        }
        xml.append("<changefreq>").append(changefreq).append("</changefreq>");
        xml.append("<priority>").append(priority).append("</priority></url>\n");
    }

    private String escape(String value) {
        return value.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }
}
