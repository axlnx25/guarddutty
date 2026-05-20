package com.douane.guarddutty.groups.domain;

import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.shared.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "groups")
@Getter @Setter @SuperBuilder
@NoArgsConstructor @AllArgsConstructor
public class Group extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "promotion_id", nullable = false)
    private Promotion promotion;

    @Column(name = "name", nullable = false, length = 50)
    private String name;

    @Column(name = "size", nullable = false)
    @Builder.Default
    private int size = 4;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;
}
