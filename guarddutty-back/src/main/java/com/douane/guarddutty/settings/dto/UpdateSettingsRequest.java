package com.douane.guarddutty.settings.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UpdateSettingsRequest {
    @NotNull private String startHour;
    @NotNull private String endHour;
    @Min(1) @Max(24) private int slotDuration;
    @Min(2)   private int groupSize;
    @Min(0)   private int alertDelay;
    @Min(7)   private int planningDays;
}
