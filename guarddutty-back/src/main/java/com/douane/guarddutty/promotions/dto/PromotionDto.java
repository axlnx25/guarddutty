package com.douane.guarddutty.promotions.dto;

import lombok.Builder;
import lombok.Getter;
import java.util.UUID;

@Getter @Builder
public class PromotionDto {
    private UUID    id;
    private String  name;
    private String  code;
    private String  anneeScolaire;
    private boolean isActive;
    private long    studentCount;
    private long    groupCount;
    private boolean hasConfig;
}
