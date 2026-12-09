package com.hardalive.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "media")
@Getter
@Setter
@NoArgsConstructor
public class Media extends BaseEntity {

    @Column(nullable = false, length = 1000)
    private String url;

    @Column(length = 300)
    private String publicId;

    @Column(nullable = false, length = 250)
    private String fileName;

    @Column(length = 80)
    private String contentType;

    private Long sizeBytes;

    @Column(length = 300)
    private String altText;
}
