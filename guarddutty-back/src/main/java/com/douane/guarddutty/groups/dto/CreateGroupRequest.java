package com.douane.guarddutty.groups.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.UUID;

@Data
public class CreateGroupRequest {
    @NotNull(message = "La promotion est requise")
    private UUID promotionId;

    @NotBlank(message = "Le nom est requis")
    private String name;
}
