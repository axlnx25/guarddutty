package com.douane.guarddutty.promotions.domain;

import com.douane.guarddutty.shared.domain.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "promotions")
@Getter @Setter @SuperBuilder
@NoArgsConstructor @AllArgsConstructor
public class Promotion extends BaseEntity {

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "code", nullable = false, unique = true, length = 50)
    private String code;

    @Column(name = "annee_scolaire", nullable = false, length = 20)
    private String anneeScolaire;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean active = true;
}
