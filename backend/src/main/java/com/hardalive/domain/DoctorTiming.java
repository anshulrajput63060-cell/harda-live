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
public class DoctorTiming {

    @Column(name = "day_of_week", length = 40)
    private String day;

    @Column(name = "from_time", length = 20)
    private String from;

    @Column(name = "to_time", length = 20)
    private String to;

    public DoctorTiming(String day, String from, String to) {
        this.day = day;
        this.from = from;
        this.to = to;
    }
}
