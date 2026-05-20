import { apiClient } from "@/shared/lib/apiClient";
import type {
  MyPortal, CurrentDuty, PlanningSlot, HistoryItem, Notification,
} from "../types";

export const portalApi = {
  /**
   * GET /api/portal/me
   * Données personnelles de l'élève connecté.
   * Le promotionId est lu depuis le JWT côté backend — pas de paramètre à envoyer.
   */
  getMe: (): Promise<MyPortal> =>
    apiClient.get<MyPortal>("/portal/me"),

  /**
   * GET /api/portal/current-duty
   * Permanence en cours pour la promotion de l'élève.
   * Retourne null si aucune permanence active.
   */
  getCurrentDuty: (): Promise<CurrentDuty | null> =>
    apiClient.get<CurrentDuty | null>("/portal/current-duty"),

  /**
   * GET /api/portal/my-duties
   * Historique complet des permanences de l'élève.
   */
  getMyDuties: (): Promise<HistoryItem[]> =>
    apiClient.get<HistoryItem[]>("/portal/my-duties"),

  /**
   * GET /api/portal/planning
   * Planning des N prochains jours (vue élève).
   */
  getPlanning: (): Promise<PlanningSlot[]> =>
    apiClient.get<PlanningSlot[]>("/portal/planning"),
};
