package com.myportfolio.project.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record ProjectReorderRequest(

        @NotNull
        List<@NotNull @Positive Long> projectIds

) {
}
