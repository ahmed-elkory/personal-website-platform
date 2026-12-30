package com.myportfolio.contact.dto;

public record PublicContactResponse(

        String email,
        String location,

        String githubUrl,
        String linkedinUrl,
        String xUrl,

        String formHeadlineEn,
        String formHeadlineAr,
        String formHeadlineAccentEn,
        String formHeadlineAccentAr,

        String formDescriptionEn,
        String formDescriptionAr

) {
}