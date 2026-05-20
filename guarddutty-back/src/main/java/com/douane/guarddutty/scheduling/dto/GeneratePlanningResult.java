package com.douane.guarddutty.scheduling.dto;

import lombok.Builder;
import lombok.Getter;

@Getter @Builder
public class GeneratePlanningResult {
    private int dutiesCreated;
    private int dutiesDeleted;
    private int daysPlanned;
}
