package com.myportfolio.experience.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.util.List;

public record ExperienceCreateUpdateRequest(

        @NotBlank
        @Size(max = 200)
        String titleEn,

        @Size(max = 200)
        String titleAr,

        @NotBlank
        @Size(max = 200)
        String companyEn,

        @Size(max = 200)
        String companyAr,

        @Size(max = 2048)
        String companyUrl,

        @NotBlank
        @Size(max = 100)
        String startDate,

        @Size(max = 100)
        String endDate,

        boolean current,

        String achievementsEn,

        String achievementsAr,

        @NotNull
        @PositiveOrZero
        Integer displayOrder,

        @NotNull
        List<
                @NotBlank
                @Size(max = 100)
                        String
                > technologies

) {
}