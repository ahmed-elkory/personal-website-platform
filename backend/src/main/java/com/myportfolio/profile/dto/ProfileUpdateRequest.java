package com.myportfolio.profile.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(

        @NotBlank
        @Size(max = 150)
        String fullNameEn,

        @Size(max = 150)
        String fullNameAr,

        @Size(max = 200)
        String eyebrowEn,

        @Size(max = 200)
        String eyebrowAr,

        @NotBlank
        @Size(max = 255)
        String headlineEn,

        @Size(max = 255)
        String headlineAr,

        @Size(max = 300)
        String bioEn,

        @Size(max = 300)
        String bioAr,

        @Size(max = 255)
        String editorialHeadlineEn,

        @Size(max = 255)
        String editorialHeadlineAr,

        String philosophyEn,

        String philosophyAr,

        @Size(max = 100)
        String primaryCtaLabelEn,

        @Size(max = 100)
        String primaryCtaLabelAr,

        @Size(max = 500)
        String primaryCtaTarget,

        @Size(max = 100)
        String resumeLabelEn,

        @Size(max = 100)
        String resumeLabelAr,

        @Size(max = 500)
        String resumeFilePath,

        @Size(max = 500)
        String profileImagePath

) {
}
