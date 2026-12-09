package com.hardalive.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "doctors")
@Getter
@Setter
@NoArgsConstructor
public class Doctor extends BaseEntity {

    @Column(nullable = false, unique = true, length = 200)
    private String slug;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(length = 160)
    private String nameEn;

    @Column(length = 1000)
    private String imageUrl;

    @Column(length = 200)
    private String qualification;

    private Integer experienceYears;

    @Lob
    private String about;

    @Column(length = 200)
    private String languages;

    private Integer consultationFee;

    @Column(length = 25)
    private String contactPhone;

    @Column(length = 160)
    private String contactEmail;

    @Column(nullable = false)
    private boolean verified = false;

    @Column(nullable = false)
    private boolean sponsored = false;

    @Column(nullable = false)
    private boolean published = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "specialisation_id")
    private Specialisation specialisation;

    @ManyToOne(fetch = FetchType.LAZY, cascade = jakarta.persistence.CascadeType.PERSIST)
    @JoinColumn(name = "clinic_id")
    private Clinic clinic;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "doctor_availability", joinColumns = @JoinColumn(name = "doctor_id"))
    @OrderColumn(name = "position")
    private List<DoctorTiming> timings = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "doctor_available_dates", joinColumns = @JoinColumn(name = "doctor_id"))
    @OrderColumn(name = "position")
    private List<String> availability = new ArrayList<>();
}
