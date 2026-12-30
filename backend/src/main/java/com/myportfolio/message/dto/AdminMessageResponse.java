package com.myportfolio.message.dto;

import com.myportfolio.message.ContactMessageStatus;

import java.time.Instant;

public record AdminMessageResponse(
        Long id,
        String name,
        String email,
        String subject,
        String message,
        ContactMessageStatus status,
        Instant createdAt,
        Instant updatedAt
) {
}