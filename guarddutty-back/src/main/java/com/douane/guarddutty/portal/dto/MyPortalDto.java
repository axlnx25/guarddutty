package com.douane.guarddutty.portal.dto;

import lombok.Builder;
import lombok.Getter;
import java.util.UUID;

@Getter @Builder
public class MyPortalDto {

    private UserInfo   user;
    private PromotionInfo promotion;
    private GroupInfo  group;
    private StatsInfo  stats;
    private MyDutyDto  nextDuty;

    @Getter @Builder
    public static class UserInfo {
        private UUID   id;
        private String nom;
        private String prenom;
        private String role;
        // Pas de matricule dans la réponse — règle de confidentialité
    }

    @Getter @Builder
    public static class PromotionInfo {
        private UUID   id;
        private String name;
        private String code;
        private int    groupSize;
        private int    slotsPerCycle;
    }

    @Getter @Builder
    public static class GroupInfo {
        private UUID   id;
        private String name;
        private int    memberCount;
    }

    @Getter @Builder
    public static class StatsInfo {
        private long effectuees;
        private long aVenir;
        private long totalPlanifies;
        private long annuleesMois;
    }
}
