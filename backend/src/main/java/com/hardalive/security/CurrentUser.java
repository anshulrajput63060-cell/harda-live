package com.hardalive.security;

import com.hardalive.common.ApiException;
import com.hardalive.domain.Role;
import com.hardalive.domain.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class CurrentUser {

    private CurrentUser() {
    }

    public static User require() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User user)) {
            throw new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "प्रमाणीकरण आवश्यक है");
        }
        return user;
    }

    public static String primaryRole(User user) {
        for (Role role : user.getRoles()) {
            if ("SUPER_ADMIN".equals(role.getName())) return "SUPER_ADMIN";
        }
        for (Role role : user.getRoles()) {
            if ("ADMIN".equals(role.getName())) return "ADMIN";
        }
        return user.getRoles().stream()
                .map(Role::getName)
                .findFirst()
                .orElse("CONTRIBUTOR");
    }
}
