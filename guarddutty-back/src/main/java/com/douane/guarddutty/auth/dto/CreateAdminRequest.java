package com.douane.guarddutty.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateAdminRequest {

    @NotBlank(message = "Le matricule est requis")
    private String matricule;
}
