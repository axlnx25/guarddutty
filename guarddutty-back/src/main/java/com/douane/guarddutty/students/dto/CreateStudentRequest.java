package com.douane.guarddutty.students.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.UUID;

@Data
public class CreateStudentRequest {
    @NotBlank(message = "Le matricule est requis")
    private String matricule;

    @NotBlank(message = "Le nom est requis")
    private String nom;

    @NotBlank(message = "Le prénom est requis")
    private String prenom;

    private String telephone;

    @NotNull(message = "La promotion est requise")
    private UUID promotionId;

    private UUID groupId;
}
