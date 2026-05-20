package com.douane.guarddutty.notifications.dto;

import com.douane.guarddutty.shared.domain.NotificationType;
import com.douane.guarddutty.shared.domain.RecipientScope;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.UUID;

@Data
public class SendNotificationRequest {
    @NotBlank private String           title;
    @NotBlank private String           message;
    @NotNull  private NotificationType type;
    @NotNull  private RecipientScope   recipientScope;
    private UUID promotionId;
    private UUID groupId;
    private UUID recipientId;
}
