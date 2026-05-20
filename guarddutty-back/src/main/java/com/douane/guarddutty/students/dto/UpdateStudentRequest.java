package com.douane.guarddutty.students.dto;

import com.douane.guarddutty.shared.domain.StudentStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.UUID;

@Data
public class UpdateStudentRequest {
    @NotBlank private String nom;
    @NotBlank private String prenom;
    private String        telephone;
    @NotNull  private UUID promotionId;
    @NotNull  private StudentStatus statut;
}
