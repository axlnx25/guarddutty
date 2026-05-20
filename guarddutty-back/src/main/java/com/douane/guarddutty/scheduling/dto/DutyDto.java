package com.douane.guarddutty.scheduling.dto;

import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.domain.GuardSide;
import lombok.Builder;
import lombok.Getter;
import java.util.List;
import java.util.UUID;

@Getter @Builder
public class DutyDto {
    private UUID        id;
    private UUID        promotionId;
    private String      promotionName;
    private UUID        groupId;
    private String      groupName;
    private String      date;
    private String      startTime;
    private String      endTime;
    private DutyStatus  status;
    private List<AssignmentDto> assignments;

    @Getter @Builder
    public static class AssignmentDto {
        private UUID       studentId;
        private String     nom;
        private String     prenom;
        private GuardSide  side;
        // Pas de matricule — règle de confidentialité
    }
}
