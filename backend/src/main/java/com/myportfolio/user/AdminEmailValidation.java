package com.myportfolio.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

record AdminEmailValidation(

        @NotBlank
        @Email
        @Size(max = 254)
        String email

) {
}