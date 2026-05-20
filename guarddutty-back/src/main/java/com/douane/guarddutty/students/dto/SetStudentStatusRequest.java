package com.douane.guarddutty.students.dto;

import com.douane.guarddutty.shared.domain.StudentStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SetStudentStatusRequest {
    @NotNull
    private StudentStatus statut;
}
