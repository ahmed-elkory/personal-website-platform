package com.myportfolio.project.dto;

import com.myportfolio.project.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.util.List;

public record ProjectCreateUpdateRequest(

        @NotBlank
        @Size(max = 200)
        String title,

        @Size(max = 200)
        String titleAr,

        @NotBlank
        @Size(max = 200)
        String slug,

        @Size(max = 120)
        String category,

        @Size(max = 120)
        String categoryAr,

        @NotBlank
        String description,

        String descriptionAr,

        String problemSolved,

        String problemSolvedAr,

        String architectureStrategy,

        String architectureStrategyAr,

        @Size(max = 2048)
        String repositoryUrl,

        @Size(max = 2048)
        String demoUrl,

        @Size(max = 2048)
        String imageUrl,

        @NotNull
        ProjectStatus status,

        boolean featured,

        boolean published,

        @NotNull
        @PositiveOrZero
        Integer displayOrder,

        @NotNull
        List<@NotBlank @Size(max = 100) String> technologies

) {
}