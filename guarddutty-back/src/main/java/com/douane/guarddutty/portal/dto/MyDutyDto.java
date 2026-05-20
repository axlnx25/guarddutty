package com.douane.guarddutty.portal.dto;

import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.domain.GuardSide;
import lombok.Builder;
import lombok.Getter;
import java.util.UUID;

@Getter @Builder
public class MyDutyDto {
    private UUID       id;
    private String     date;
    private String     startTime;
    private String     endTime;
    private String     groupName;
    private DutyStatus status;
    private GuardSide  side;   // position de CET élève uniquement
}
