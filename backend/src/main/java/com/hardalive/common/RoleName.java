package com.hardalive.common;

import java.util.List;

public enum RoleName {
    SUPER_ADMIN,
    ADMIN,
    EDITOR,
    REPORTER,
    CONTRIBUTOR;

    /** Ordered from highest to lowest privilege. */
    public static List<RoleName> privilegeOrder() {
        return List.of(SUPER_ADMIN, ADMIN, EDITOR, REPORTER, CONTRIBUTOR);
    }
}
