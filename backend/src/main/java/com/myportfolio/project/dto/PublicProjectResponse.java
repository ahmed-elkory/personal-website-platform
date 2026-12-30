package com.myportfolio.project.dto;

import com.myportfolio.project.ProjectStatus;

import java.util.List;

public record PublicProjectResponse(

        String title,
        String titleAr,

        String slug,

        String category,
        String categoryAr,

        String description,
        String descriptionAr,

        String problemSolved,
        String problemSolvedAr,

        String architectureStrategy,
        String architectureStrategyAr,

        String repositoryUrl,
        String demoUrl,
        String imageUrl,

        ProjectStatus status,

        boolean featured,

        List<String> technologies

) {
}
