package com.myportfolio.project.dto;

import com.myportfolio.project.ProjectStatus;

import java.util.List;

public record AdminProjectResponse(

        Long id,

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
        boolean published,

        Integer displayOrder,

        List<String> technologies

) {
}