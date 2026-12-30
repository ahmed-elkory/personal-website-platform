package com.myportfolio.contact.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactUpdateRequest(

        @NotBlank
        @Email
        @Size(max = 254)
        String email,

        @Size(max = 200)
        String location,

        @Size(max = 2048)
        String githubUrl,

        @Size(max = 2048)
        String linkedinUrl,

        @Size(max = 2048)
        String xUrl,

        @Size(max = 200)
        String formHeadlineEn,

        @Size(max = 200)
        String formHeadlineAr,

        @Size(max = 200)
        String formHeadlineAccentEn,

        @Size(max = 200)
        String formHeadlineAccentAr,

        String formDescriptionEn,

        String formDescriptionAr

) {
}