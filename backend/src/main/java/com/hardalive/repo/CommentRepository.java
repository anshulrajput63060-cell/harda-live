package com.hardalive.repo;

import com.hardalive.domain.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByArticleIdAndApprovedTrueOrderByCreatedAtDesc(Long articleId);

    List<Comment> findTop200ByOrderByCreatedAtDesc();

    long countByApprovedFalse();

    long countByArticleIdAndApprovedTrue(Long articleId);

    void deleteByArticleId(Long articleId);
}
