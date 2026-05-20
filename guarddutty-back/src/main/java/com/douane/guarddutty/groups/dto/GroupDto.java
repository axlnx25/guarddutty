package com.douane.guarddutty.groups.dto;

import lombok.Builder;
import lombok.Getter;
import java.util.List;
import java.util.UUID;

@Getter @Builder
public class GroupDto {
    private UUID   id;
    private UUID   promotionId;
    private String name;
    private int    size;
    private boolean active;
    private int    memberCount;
    private List<MemberInfo> members;
    private DutyInfo nextDuty;
    private DutyInfo currentDuty;

    @Getter @Builder
    public static class MemberInfo {
        private UUID   studentId;
        private String nom;
        private String prenom;
    }

    @Getter @Builder
    public static class DutyInfo {
        private String date;
        private String startTime;
        private String endTime;
    }
}
