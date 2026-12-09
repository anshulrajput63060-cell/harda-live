package com.hardalive.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final String uploadDirectory;
    private final String publicBaseUrl;

    public WebMvcConfig(@Value("${app.uploads.directory:./uploads}") String uploadDirectory,
                        @Value("${app.uploads.public-base-url:/uploads}") String publicBaseUrl) {
        this.uploadDirectory = uploadDirectory;
        this.publicBaseUrl = publicBaseUrl;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        String location = Paths.get(uploadDirectory).toAbsolutePath().normalize().toUri().toString();
        registry.addResourceHandler(publicBaseUrl + "/**")
                .addResourceLocations(location);
    }
}
