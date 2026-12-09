package com.hardalive.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
public class ImageRef {

    @Column(name = "url", nullable = false, length = 1000)
    private String url;

    @Column(name = "caption", length = 400)
    private String caption;

    public ImageRef(String url, String caption) {
        this.url = url;
        this.caption = caption;
    }
}
