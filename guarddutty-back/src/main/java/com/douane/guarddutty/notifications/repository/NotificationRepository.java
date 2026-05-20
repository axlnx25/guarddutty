package com.douane.guarddutty.notifications.repository;

import com.douane.guarddutty.notifications.domain.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    @Query("""
        SELECT n FROM Notification n
        WHERE n.recipientScope = 'ALL'
           OR (n.recipientScope = 'PROMOTION' AND n.promotion.id = :promoId)
           OR (n.recipientScope = 'GROUP'     AND n.group.id     = :groupId)
           OR (n.recipientScope = 'INDIVIDUAL'AND n.recipient.id = :studentId)
        ORDER BY n.createdAt DESC
    """)
    List<Notification> findForStudent(
            @Param("promoId")    UUID promotionId,
            @Param("groupId")    UUID groupId,
            @Param("studentId")  UUID studentId);
}
