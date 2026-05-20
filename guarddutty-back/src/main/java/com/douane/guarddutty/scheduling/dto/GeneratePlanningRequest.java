package com.douane.guarddutty.scheduling.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class GeneratePlanningRequest {
    @NotNull
    private UUID promotionId;

    @NotNull
    private LocalDate fromDate;

    private boolean forceOverwrite;
}
