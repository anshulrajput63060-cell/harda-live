package com.hardalive.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public final class DoctorDtos {

    private DoctorDtos() {
    }

    public record SpecialisationDto(Long id, String name, String slug) {
    }

    public record ClinicDto(Long id, String name, String address, String area, String phone, String mapUrl) {
    }

    public record TimingDto(String day, String from, String to) {
    }

    public record DoctorDto(
            Long id, String slug, String name, String nameEn, String imageUrl,
            SpecialisationDto specialisation, String qualification, Integer experienceYears,
            ClinicDto clinic, String about, String languages, Integer consultationFee,
            String contactPhone, String contactEmail, List<TimingDto> timings,
            List<String> availability, boolean verified, boolean sponsored, boolean published
    ) {
    }

    public record ClinicInput(String name, String address, String area, String phone, String mapUrl) {
    }

    public record TimingInput(String day, String from, String to) {
    }

    public record Request(
            @NotBlank(message = "डॉक्टर का नाम आवश्यक है") String name,
            String nameEn,
            @NotNull(message = "विशेषज्ञता आवश्यक है") Long specialisationId,
            String qualification,
            Integer experienceYears,
            String imageUrl,
            String about,
            String languages,
            Integer consultationFee,
            String contactPhone,
            String contactEmail,
            ClinicInput clinic,
            List<TimingInput> timings,
            List<String> availability,
            boolean verified,
            boolean sponsored,
            boolean published
    ) {
    }
}
