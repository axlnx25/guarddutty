package com.douane.guarddutty.settings.dto;

import lombok.Builder;
import lombok.Getter;
import java.util.UUID;

@Getter @Builder
public class SettingsDto {
    private UUID   id;
    private UUID   promotionId;
    private String startHour;
    private String endHour;
    private int    slotDuration;
    private int    groupSize;
    private int    alertDelay;
    private int    planningDays;
}
