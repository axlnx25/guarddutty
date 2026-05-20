package com.douane.guarddutty.students.domain;

import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.shared.domain.BaseEntity;
import com.douane.guarddutty.shared.domain.StudentStatus;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "students")
@Getter @Setter @SuperBuilder
@NoArgsConstructor @AllArgsConstructor
public class Student extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "promotion_id", nullable = false)
    private Promotion promotion;

    @Column(name = "nom", nullable = false, length = 100)
    private String nom;

    @Column(name = "prenom", nullable = false, length = 100)
    private String prenom;

    @Column(name = "telephone", length = 20)
    private String telephone;

    @Enumerated(EnumType.STRING)
    @Column(name = "statut", nullable = false, length = 10)
    @Builder.Default
    private StudentStatus statut = StudentStatus.ACTIF;
}
