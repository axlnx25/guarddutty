package com.douane.guarddutty.rotation.domain;

import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.shared.domain.BaseEntity;
import com.douane.guarddutty.shared.domain.GuardSide;
import com.douane.guarddutty.students.domain.Student;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "side_assignments")
@Getter @Setter @SuperBuilder
@NoArgsConstructor @AllArgsConstructor
public class SideAssignment extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "duty_id", nullable = false)
    private Duty duty;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Enumerated(EnumType.STRING)
    @Column(name = "side", nullable = false, length = 10)
    private GuardSide side;
}
