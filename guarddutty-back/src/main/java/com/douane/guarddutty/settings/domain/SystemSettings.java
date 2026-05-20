package com.douane.guarddutty.settings.domain;

import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.shared.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalTime;

@Entity
@Table(name = "system_settings")
@Getter @Setter @SuperBuilder
@NoArgsConstructor @AllArgsConstructor
public class SystemSettings extends BaseEntity {

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "promotion_id", nullable = false, unique = true)
    private Promotion promotion;

    @Column(name = "start_hour", nullable = false)
    @Builder.Default
    private LocalTime startHour = LocalTime.of(6, 0);

    @Column(name = "end_hour", nullable = false)
    @Builder.Default
    private LocalTime endHour = LocalTime.of(18, 0);

    /** Durée d'un créneau, en heures. */
    @Column(name = "slot_duration", nullable = false)
    @Builder.Default
    private int slotDuration = 2;

    @Column(name = "group_size", nullable = false)
    @Builder.Default
    private int groupSize = 4;

    @Column(name = "alert_delay", nullable = false)
    @Builder.Default
    private int alertDelay = 15;

    @Column(name = "planning_days", nullable = false)
    @Builder.Default
    private int planningDays = 30;
}
