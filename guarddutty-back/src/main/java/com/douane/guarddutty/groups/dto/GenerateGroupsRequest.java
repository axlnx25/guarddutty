package com.douane.guarddutty.groups.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.UUID;

@Data
public class GenerateGroupsRequest {
    @NotNull
    private UUID promotionId;

    @Min(2)
    private int groupSize;

    private boolean reset;
}
