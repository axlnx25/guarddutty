package com.douane.guarddutty.notifications.dto;

import com.douane.guarddutty.shared.domain.NotificationType;
import lombok.Builder;
import lombok.Getter;
import java.util.UUID;

@Getter @Builder
public class NotificationDto {
    private UUID             id;
    private String           title;
    private String           body;
    private NotificationType type;
    private boolean          read;
    private String           createdAt;
}
