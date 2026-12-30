package com.myportfolio.experience.dto;

import java.util.List;

public record AdminExperienceResponse(

        Long id,

        String titleEn,
        String titleAr,

        String companyEn,
        String companyAr,
        String companyUrl,

        String startDate,
        String endDate,
        boolean current,

        String achievementsEn,
        String achievementsAr,

        Integer displayOrder,

        List<String> technologies

) {
}