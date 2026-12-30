package com.myportfolio.message.dto;

import com.myportfolio.message.ContactMessageStatus;
import jakarta.validation.constraints.NotNull;

public record MessageStatusUpdateRequest(

        @NotNull
        ContactMessageStatus status

) {
}