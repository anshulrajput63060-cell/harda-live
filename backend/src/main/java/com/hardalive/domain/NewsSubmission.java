package com.hardalive.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "news_submissions")
@Getter
@Setter
@NoArgsConstructor
public class NewsSubmission extends BaseEntity {

    @Column(nullable = false, length = 220)
    private String title;

    @Column(length = 120)
    private String categoryName;

    @Column(length = 200)
    private String location;

    @Column(nullable = false, length = 120)
    private String submitterName;

    @Column(nullable = false, length = 25)
    private String submitterPhone;

    @Column(length = 160)
    private String submitterEmail;

    @Lob
    @Column(nullable = false)
    private String content;

    @Column(length = 1000)
    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EnquiryStatus status = EnquiryStatus.PENDING;

    @Column(length = 1000)
    private String internalNote;
}
