package com.hardalive.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "specialisations")
@Getter
@Setter
@NoArgsConstructor
public class Specialisation extends BaseEntity {

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 120)
    private String slug;

    public Specialisation(String name, String slug) {
        this.name = name;
        this.slug = slug;
    }
}
