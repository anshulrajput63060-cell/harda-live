package com.hardalive.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "website_settings")
@Getter
@Setter
@NoArgsConstructor
public class SiteSettings extends BaseEntity {

    @Column(nullable = false, length = 120)
    private String siteName = "हरदा लाइव";

    @Column(nullable = false, length = 120)
    private String siteNameEn = "Harda Live";

    @Column(length = 250)
    private String tagline;

    private String logoUrl;

    private String faviconUrl;

    @Column(length = 160)
    private String contactEmail;

    @Column(length = 25)
    private String contactPhone;

    @Column(length = 400)
    private String address;

    @Column(length = 500)
    private String facebookUrl;

    @Column(length = 500)
    private String twitterUrl;

    @Column(length = 500)
    private String instagramUrl;

    @Column(length = 500)
    private String youtubeUrl;

    @Column(length = 25)
    private String whatsappNumber;

    @Column(length = 600)
    private String footerText;

    @Column(length = 250)
    private String seoTitle;

    @Column(length = 400)
    private String seoDescription;

    @Column(length = 1000)
    private String mapEmbedUrl;
}
