package com.douane.guarddutty.students.dto;

import com.douane.guarddutty.shared.domain.StudentStatus;
import lombok.Builder;
import lombok.Getter;
import java.util.UUID;

@Getter @Builder
public class StudentDto {
    private UUID          id;
    private String        matricule;
    private String        nom;
    private String        prenom;
    private String        telephone;
    private UUID          promotionId;
    private String        promotionCode;
    private UUID          groupId;
    private String        groupName;
    private StudentStatus statut;
}
