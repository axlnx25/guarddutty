package com.douane.guarddutty.portal.dto;

import lombok.Builder;
import lombok.Getter;
import java.util.List;
import java.util.UUID;

@Getter @Builder
public class CurrentDutyDto {
    private UUID   id;
    private String groupName;
    private String date;
    private String startTime;
    private String endTime;
    private List<MemberInfo> north;
    private List<MemberInfo> south;

    @Getter @Builder
    public static class MemberInfo {
        private UUID   studentId;
        private String nom;
        private String prenom;
        // Pas de matricule — règle de confidentialité absolue
    }
}
