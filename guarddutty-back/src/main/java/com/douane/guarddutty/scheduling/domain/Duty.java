package com.douane.guarddutty.scheduling.domain;

import com.douane.guarddutty.groups.domain.Group;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.shared.domain.BaseEntity;
import com.douane.guarddutty.shared.domain.DutyStatus;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "duties")
@Getter @Setter @SuperBuilder
@NoArgsConstructor @AllArgsConstructor
public class Duty extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "promotion_id", nullable = false)
    private Promotion promotion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private Group group;

    @Column(name = "date", nullable = false)
    private LocalDate date;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private DutyStatus status = DutyStatus.PLANIFIEE;
}
