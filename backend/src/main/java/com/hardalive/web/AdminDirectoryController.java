package com.hardalive.web;

import com.hardalive.common.ApiResponse;
import com.hardalive.common.PageResponse;
import com.hardalive.dto.DoctorDtos;
import com.hardalive.dto.EventDtos;
import com.hardalive.service.DoctorService;
import com.hardalive.service.EventService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','EDITOR')")
public class AdminDirectoryController {

    private final DoctorService doctorService;
    private final EventService eventService;

    public AdminDirectoryController(DoctorService doctorService, EventService eventService) {
        this.doctorService = doctorService;
        this.eventService = eventService;
    }

    @GetMapping("/doctors")
    public ApiResponse<PageResponse<DoctorDtos.DoctorDto>> doctors(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ApiResponse.ok(doctorService.listAdmin(page, size));
    }

    @PostMapping("/doctors")
    public ApiResponse<DoctorDtos.DoctorDto> createDoctor(@Valid @RequestBody DoctorDtos.Request request) {
        return ApiResponse.ok(doctorService.create(request), "डॉक्टर जोड़ा गया");
    }

    @PutMapping("/doctors/{id}")
    public ApiResponse<DoctorDtos.DoctorDto> updateDoctor(@PathVariable Long id,
                                                          @Valid @RequestBody DoctorDtos.Request request) {
        return ApiResponse.ok(doctorService.update(id, request), "डॉक्टर अपडेट हुआ");
    }

    @DeleteMapping("/doctors/{id}")
    public ApiResponse<Void> deleteDoctor(@PathVariable Long id) {
        doctorService.delete(id);
        return ApiResponse.message("डॉक्टर हटाया गया");
    }

    @GetMapping("/events")
    public ApiResponse<PageResponse<EventDtos.EventDto>> events(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ApiResponse.ok(eventService.listAdmin(page, size));
    }

    @PostMapping("/events")
    public ApiResponse<EventDtos.EventDto> createEvent(@Valid @RequestBody EventDtos.Request request) {
        return ApiResponse.ok(eventService.create(request), "कार्यक्रम जोड़ा गया");
    }

    @PutMapping("/events/{id}")
    public ApiResponse<EventDtos.EventDto> updateEvent(@PathVariable Long id,
                                                       @Valid @RequestBody EventDtos.Request request) {
        return ApiResponse.ok(eventService.update(id, request), "कार्यक्रम अपडेट हुआ");
    }

    @DeleteMapping("/events/{id}")
    public ApiResponse<Void> deleteEvent(@PathVariable Long id) {
        eventService.delete(id);
        return ApiResponse.message("कार्यक्रम हटाया गया");
    }
}
