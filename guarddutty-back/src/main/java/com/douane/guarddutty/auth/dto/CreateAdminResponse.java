package com.douane.guarddutty.auth.dto;

import com.douane.guarddutty.shared.domain.Role;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class CreateAdminResponse {

    private AdminInfo user;
    private String    temporaryPassword;  // affiché une seule fois

    @Getter
    @Builder
    public static class AdminInfo {
        private UUID   id;
        private String matricule;
        private Role   role;
        private boolean isActive;
    }
}
