import { apiClient } from "@/shared/lib/apiClient";
import type { Notification } from "@/features/portal/types";

export interface SendNotificationRequest {
  title: string;
  message: string;
  type: "RAPPEL" | "ANNONCE";
  recipientScope: "ALL" | "PROMOTION" | "GROUP" | "INDIVIDUAL";
  promotionId?: string;
  groupId?: string;
  recipientId?: string;
}

export const notificationsApi = {
  /**
   * GET /api/notifications
   * Notifications de l'élève connecté.
   */
  getAll: (): Promise<Notification[]> =>
    apiClient.get<Notification[]>("/notifications"),

  /**
   * GET /api/notifications/unread-count
   * Nombre de notifications non lues (pour le badge navbar).
   */
  getUnreadCount: (): Promise<number> =>
    apiClient.get<number>("/notifications/unread-count"),

  /**
   * PUT /api/notifications/:id/read
   * Marque une notification comme lue.
   */
  markRead: (id: string): Promise<void> =>
    apiClient.put<void>(`/notifications/${id}/read`),

  /**
   * POST /api/notifications
   * Admin uniquement — envoie un message à des destinataires.
   */
  send: (data: SendNotificationRequest): Promise<void> =>
    apiClient.post<void>("/notifications", data),
};
