package com.douane.guarddutty.portal.dto;

import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.domain.GuardSide;
import lombok.Builder;
import lombok.Getter;
import java.util.List;
import java.util.UUID;

@Getter @Builder
public class PlanningSlotDto {
    private UUID       id;
    private String     date;
    private String     startTime;
    private String     endTime;
    private UUID       groupId;
    private String     groupName;
    private DutyStatus status;
    private boolean    isMyDuty;
    private GuardSide  mySide;    // position de l'élève dans ce créneau (null si pas le sien)
    private List<SlotMember> members;

    @Getter @Builder
    public static class SlotMember {
        private UUID      studentId;
        private String    nom;
        private String    prenom;
        private GuardSide side;
        // Pas de matricule
    }
}
