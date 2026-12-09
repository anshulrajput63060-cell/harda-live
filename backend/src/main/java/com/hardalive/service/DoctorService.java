package com.hardalive.service;

import com.hardalive.common.ApiException;
import com.hardalive.common.PageResponse;
import com.hardalive.common.Slugs;
import com.hardalive.domain.Clinic;
import com.hardalive.domain.Doctor;
import com.hardalive.domain.DoctorTiming;
import com.hardalive.domain.Specialisation;
import com.hardalive.dto.DoctorDtos;
import com.hardalive.repo.ClinicRepository;
import com.hardalive.repo.DoctorRepository;
import com.hardalive.repo.SpecialisationRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final SpecialisationRepository specialisationRepository;
    private final ClinicRepository clinicRepository;

    public DoctorService(DoctorRepository doctorRepository,
                         SpecialisationRepository specialisationRepository,
                         ClinicRepository clinicRepository) {
        this.doctorRepository = doctorRepository;
        this.specialisationRepository = specialisationRepository;
        this.clinicRepository = clinicRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<DoctorDtos.DoctorDto> listPublic(int page, int size, String specialisation, String q) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 60),
                Sort.by(Sort.Direction.ASC, "name"));
        Page<Doctor> result = doctorRepository.findPublic(blankToNull(specialisation), blankToNull(q), pageable);
        return PageResponse.of(result, this::toDto);
    }

    @Transactional(readOnly = true)
    public List<DoctorDtos.DoctorDto> verified(int limit) {
        return doctorRepository.findByPublishedTrueAndVerifiedTrueOrderByIdAsc(PageRequest.of(0, limit))
                .stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public DoctorDtos.DoctorDto publicDetail(String slug) {
        Doctor doctor = doctorRepository.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> ApiException.notFound("डॉक्टर की प्रोफ़ाइल नहीं मिली"));
        return toDto(doctor);
    }

    @Transactional(readOnly = true)
    public PageResponse<DoctorDtos.DoctorDto> listAdmin(int page, int size) {
        return PageResponse.of(doctorRepository.findAllByOrderByCreatedAtDesc(
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100))), this::toDto);
    }

    @Transactional(readOnly = true)
    public Doctor requireDoctor(Long id) {
        return doctorRepository.findById(id).orElseThrow(() -> ApiException.badRequest("डॉक्टर नहीं मिला"));
    }

    @Transactional
    public DoctorDtos.DoctorDto create(DoctorDtos.Request request) {
        Doctor doctor = new Doctor();
        apply(doctor, request, true);
        return toDto(doctorRepository.save(doctor));
    }

    @Transactional
    public DoctorDtos.DoctorDto update(Long id, DoctorDtos.Request request) {
        Doctor doctor = requireDoctor(id);
        apply(doctor, request, false);
        return toDto(doctorRepository.save(doctor));
    }

    @Transactional
    public void delete(Long id) {
        doctorRepository.delete(requireDoctor(id));
    }

    private void apply(Doctor doctor, DoctorDtos.Request request, boolean isNew) {
        doctor.setName(request.name().trim());
        doctor.setNameEn(request.nameEn());
        doctor.setQualification(request.qualification());
        doctor.setExperienceYears(request.experienceYears());
        doctor.setImageUrl(request.imageUrl());
        doctor.setAbout(request.about());
        doctor.setLanguages(request.languages());
        doctor.setConsultationFee(request.consultationFee());
        doctor.setContactPhone(request.contactPhone());
        doctor.setContactEmail(request.contactEmail());
        doctor.setVerified(request.verified());
        doctor.setSponsored(request.sponsored());
        doctor.setPublished(request.published());

        Specialisation specialisation = specialisationRepository.findById(request.specialisationId())
                .orElseThrow(() -> ApiException.badRequest("विशेषज्ञता नहीं मिली"));
        doctor.setSpecialisation(specialisation);

        if (request.clinic() != null && request.clinic().name() != null && !request.clinic().name().isBlank()) {
            Clinic clinic = doctor.getClinic();
            if (clinic == null) {
                clinic = new Clinic();
            }
            clinic.setName(request.clinic().name().trim());
            clinic.setAddress(request.clinic().address() == null ? "" : request.clinic().address().trim());
            clinic.setArea(request.clinic().area());
            clinic.setPhone(request.clinic().phone());
            clinic.setMapUrl(request.clinic().mapUrl());
            doctor.setClinic(clinicRepository.save(clinic));
        }

        List<DoctorTiming> timings = new ArrayList<>();
        if (request.timings() != null) {
            for (DoctorDtos.TimingInput timing : request.timings()) {
                if (timing != null && timing.day() != null && !timing.day().isBlank()) {
                    timings.add(new DoctorTiming(timing.day().trim(), timing.from(), timing.to()));
                }
            }
        }
        doctor.setTimings(timings);
        doctor.setAvailability(request.availability() == null ? List.of() : request.availability());

        if (isNew || doctor.getSlug() == null) {
            doctor.setSlug(Slugs.unique(Slugs.slugify(request.name()), doctorRepository::existsBySlug));
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    public DoctorDtos.DoctorDto toDto(Doctor doctor) {
        DoctorDtos.ClinicDto clinic = null;
        if (doctor.getClinic() != null) {
            Clinic c = doctor.getClinic();
            clinic = new DoctorDtos.ClinicDto(c.getId(), c.getName(), c.getAddress(), c.getArea(), c.getPhone(), c.getMapUrl());
        }
        DoctorDtos.SpecialisationDto specialisation = null;
        if (doctor.getSpecialisation() != null) {
            Specialisation s = doctor.getSpecialisation();
            specialisation = new DoctorDtos.SpecialisationDto(s.getId(), s.getName(), s.getSlug());
        }
        List<DoctorDtos.TimingDto> timings = doctor.getTimings().stream()
                .map(t -> new DoctorDtos.TimingDto(t.getDay(), t.getFrom(), t.getTo()))
                .toList();
        return new DoctorDtos.DoctorDto(doctor.getId(), doctor.getSlug(), doctor.getName(), doctor.getNameEn(),
                doctor.getImageUrl(), specialisation, doctor.getQualification(), doctor.getExperienceYears(),
                clinic, doctor.getAbout(), doctor.getLanguages(), doctor.getConsultationFee(),
                doctor.getContactPhone(), doctor.getContactEmail(), timings, doctor.getAvailability(),
                doctor.isVerified(), doctor.isSponsored(), doctor.isPublished());
    }
}
