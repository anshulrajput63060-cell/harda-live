package com.hardalive.web;

import com.hardalive.common.ApiResponse;
import com.hardalive.dto.AdminDtos;
import com.hardalive.security.CurrentUser;
import com.hardalive.service.AdminService;
import com.hardalive.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
public class AdminUserController {

    private final AdminService adminService;
    private final SettingsService settingsService;

    public AdminUserController(AdminService adminService, SettingsService settingsService) {
        this.adminService = adminService;
        this.settingsService = settingsService;
    }

    @GetMapping("/users")
    public ApiResponse<List<AdminDtos.UserDto>> users() {
        return ApiResponse.ok(adminService.users());
    }

    @PostMapping("/users")
    public ApiResponse<AdminDtos.UserDto> create(@Valid @RequestBody AdminDtos.UserRequest request) {
        return ApiResponse.ok(adminService.createUser(request), "उपयोगकर्ता जोड़ा गया");
    }

    @PutMapping("/users/{id}")
    public ApiResponse<AdminDtos.UserDto> update(@PathVariable Long id,
                                                 @Valid @RequestBody AdminDtos.UserRequest request) {
        return ApiResponse.ok(adminService.updateUser(id, request), "उपयोगकर्ता अपडेट हुआ");
    }

    @DeleteMapping("/users/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        adminService.deleteUser(id, CurrentUser.require().getEmail());
        return ApiResponse.message("उपयोगकर्ता हटाया गया");
    }

    @GetMapping("/settings")
    public ApiResponse<AdminDtos.SettingsDto> settings() {
        return ApiResponse.ok(settingsService.get());
    }

    @PutMapping("/settings")
    public ApiResponse<AdminDtos.SettingsDto> updateSettings(@RequestBody AdminDtos.SettingsDto request) {
        return ApiResponse.ok(settingsService.update(request), "सेटिंग्स सहेजी गईं");
    }
}
