package com.douane.guarddutty.notifications.repository;

import com.douane.guarddutty.notifications.domain.NotificationRead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Set;
import java.util.UUID;

@Repository
public interface NotificationReadRepository extends JpaRepository<NotificationRead, UUID> {

    @Query("SELECT nr.notification.id FROM NotificationRead nr WHERE nr.student.id = :studentId")
    Set<UUID> findReadNotificationIdsByStudentId(@Param("studentId") UUID studentId);

    long countByStudentIdAndNotificationIdIn(UUID studentId, java.util.List<UUID> notificationIds);

    boolean existsByNotificationIdAndStudentId(UUID notificationId, UUID studentId);
}
