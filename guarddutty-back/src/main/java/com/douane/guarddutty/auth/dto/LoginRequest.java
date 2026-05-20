package com.douane.guarddutty.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    @NotBlank(message = "Le matricule est requis")
    private String matricule;

    @NotBlank(message = "Le mot de passe est requis")
    private String password;
}
