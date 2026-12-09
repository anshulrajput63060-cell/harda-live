package com.hardalive.web;

import com.hardalive.common.ApiResponse;
import com.hardalive.domain.Article;
import com.hardalive.domain.Bookmark;
import com.hardalive.domain.User;
import com.hardalive.dto.ArticleDtos;
import com.hardalive.repo.ArticleRepository;
import com.hardalive.repo.BookmarkRepository;
import com.hardalive.security.CurrentUser;
import com.hardalive.service.ArticleService;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final BookmarkRepository bookmarkRepository;
    private final ArticleRepository articleRepository;
    private final ArticleService articleService;

    public AccountController(BookmarkRepository bookmarkRepository, ArticleRepository articleRepository,
                             ArticleService articleService) {
        this.bookmarkRepository = bookmarkRepository;
        this.articleRepository = articleRepository;
        this.articleService = articleService;
    }

    @GetMapping("/bookmarks")
    @Transactional(readOnly = true)
    public ApiResponse<List<ArticleDtos.Summary>> bookmarks() {
        User user = CurrentUser.require();
        List<ArticleDtos.Summary> items = bookmarkRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(Bookmark::getArticle)
                .map(articleService::toSummary)
                .toList();
        return ApiResponse.ok(items);
    }

    @PostMapping("/bookmarks/{articleId}")
    @Transactional
    public ApiResponse<Boolean> toggleBookmark(@PathVariable Long articleId) {
        User user = CurrentUser.require();
        Optional<Bookmark> existing = bookmarkRepository.findByUserIdAndArticleId(user.getId(), articleId);
        if (existing.isPresent()) {
            bookmarkRepository.delete(existing.get());
            return ApiResponse.ok(false);
        }
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> com.hardalive.common.ApiException.notFound("खबर नहीं मिली"));
        Bookmark bookmark = new Bookmark();
        bookmark.setUser(user);
        bookmark.setArticle(article);
        bookmarkRepository.save(bookmark);
        return ApiResponse.ok(true);
    }
}
