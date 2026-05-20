package com.douane.guarddutty.promotions.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreatePromotionRequest {
    @NotBlank(message = "Le nom est requis")
    private String name;

    @NotBlank(message = "Le code est requis")
    private String code;

    @NotBlank(message = "L'année scolaire est requise")
    private String anneeScolaire;
}
