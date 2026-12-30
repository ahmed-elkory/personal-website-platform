package com.myportfolio.auth.dto;

public record AuthResponse(
        boolean authenticated,
        String email,
        String role
) {
}