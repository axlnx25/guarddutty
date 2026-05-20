package com.douane.guarddutty.notifications.domain;

import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.groups.domain.Group;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.shared.domain.BaseEntity;
import com.douane.guarddutty.shared.domain.NotificationType;
import com.douane.guarddutty.shared.domain.RecipientScope;
import com.douane.guarddutty.students.domain.Student;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "notifications")
@Getter @Setter @SuperBuilder
@NoArgsConstructor @AllArgsConstructor
public class Notification extends BaseEntity {

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "message", nullable = false, columnDefinition = "TEXT")
    private String message;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false)
    private NotificationType type;

    @Enumerated(EnumType.STRING)
    @Column(name = "recipient_scope", nullable = false)
    @Builder.Default
    private RecipientScope recipientScope = RecipientScope.ALL;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "promotion_id")
    private Promotion promotion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private Group group;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recipient_id")
    private Student recipient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sent_by")
    private User sentBy;
}
