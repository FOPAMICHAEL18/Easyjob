package com.galand.prestavice.user;

/**
 * Traduit les rôles entre la représentation backend (ROLE_USER, ROLE_ARTISAN,
 * ROLE_ADMIN — requise par Spring Security) et la représentation attendue par
 * le frontend ("client", "artisan", "admin").
 */
public final class RoleMapper {

    private RoleMapper() {}

    public static String toFrontend(UserRole role) {
        if (role == null) return "client";
        return switch (role) {
            case ROLE_ARTISAN -> "artisan";
            case ROLE_ADMIN -> "admin";
            default -> "client";
        };
    }

    public static UserRole toBackend(String role) {
        if (role == null) return UserRole.ROLE_USER;
        return switch (role.trim().toLowerCase()) {
            case "artisan" -> UserRole.ROLE_ARTISAN;
            case "admin" -> UserRole.ROLE_ADMIN;
            default -> UserRole.ROLE_USER;
        };
    }
}
