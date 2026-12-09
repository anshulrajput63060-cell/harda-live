package com.hardalive.config;

import com.hardalive.service.ArticleService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
public class ScheduledJobs {

    private static final Logger log = LoggerFactory.getLogger(ScheduledJobs.class);

    private final ArticleService articleService;

    public ScheduledJobs(ArticleService articleService) {
        this.articleService = articleService;
    }

    /** Publishes articles whose scheduled time has arrived. */
    @Scheduled(fixedDelay = 60_000L)
    public void publishDueArticles() {
        try {
            int published = articleService.publishScheduled();
            if (published > 0) {
                log.info("Auto-published {} scheduled article(s)", published);
            }
        } catch (Exception ex) {
            log.error("Scheduled publishing failed", ex);
        }
    }
}
