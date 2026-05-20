package com.douane.guarddutty.auth.dto;

import com.douane.guarddutty.shared.domain.Role;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class LoginResponse {

    private String accessToken;
    private boolean passwordMustChange;
    private UserInfo user;

    @Getter
    @Builder
    public static class UserInfo {
        private UUID   id;
        private String nom;
        private String prenom;
        private String matricule;
        private Role   role;
        private UUID   promotionId;  // null pour ADMIN / SUPER_ADMIN
    }
}
