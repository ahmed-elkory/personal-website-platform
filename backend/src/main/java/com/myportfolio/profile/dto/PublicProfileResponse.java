package com.myportfolio.profile.dto;

public record PublicProfileResponse(

        String fullNameEn,
        String fullNameAr,

        String eyebrowEn,
        String eyebrowAr,

        String headlineEn,
        String headlineAr,

        String bioEn,
        String bioAr,

        String editorialHeadlineEn,
        String editorialHeadlineAr,

        String philosophyEn,
        String philosophyAr,

        String primaryCtaLabelEn,
        String primaryCtaLabelAr,
        String primaryCtaTarget,

        String resumeLabelEn,
        String resumeLabelAr,
        String resumeFilePath,

        String profileImagePath

) {
}