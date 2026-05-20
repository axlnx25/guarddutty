import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { portalApi } from "../api/portal.api";
import { notificationsApi } from "@/features/notifications/api/notifications.api";

// ── Query keys ─────────────────────────────────────────────

export const portalKeys = {
  me:           ["portal", "me"]           as const,
  currentDuty:  ["portal", "currentDuty"]  as const,
  myDuties:     ["portal", "myDuties"]     as const,
  planning:     ["portal", "planning"]     as const,
  notifications:["portal", "notifications"]as const,
  unreadCount:  ["portal", "unreadCount"]  as const,
};

// ── Hooks ──────────────────────────────────────────────────

/** Données du tableau de bord élève */
export function useMe() {
  return useQuery({
    queryKey: portalKeys.me,
    queryFn: portalApi.getMe,
    staleTime: 5 * 60 * 1000,  // 5 minutes
  });
}

/**
 * Permanence en cours — refresh automatique toutes les 30s.
 * Utilisé dans le dashboard élève et la page Guérite.
 */
export function useCurrentDuty() {
  return useQuery({
    queryKey: portalKeys.currentDuty,
    queryFn: portalApi.getCurrentDuty,
    refetchInterval: 30_000,
    staleTime: 0,
  });
}

/** Planning des N prochains jours */
export function usePlanning() {
  return useQuery({
    queryKey: portalKeys.planning,
    queryFn: portalApi.getPlanning,
    staleTime: 5 * 60 * 1000,
  });
}

/** Historique des permanences de l'élève */
export function useMyDuties() {
  return useQuery({
    queryKey: portalKeys.myDuties,
    queryFn: portalApi.getMyDuties,
    staleTime: 5 * 60 * 1000,
  });
}

/** Notifications de l'élève */
export function useNotifications() {
  return useQuery({
    queryKey: portalKeys.notifications,
    queryFn: notificationsApi.getAll,
    staleTime: 60_000,
  });
}

/**
 * Nombre de notifications non lues — polling 30s pour le badge navbar.
 */
export function useUnreadCount() {
  return useQuery({
    queryKey: portalKeys.unreadCount,
    queryFn: notificationsApi.getUnreadCount,
    refetchInterval: 30_000,
    staleTime: 0,
  });
}

/** Marquer une notification comme lue */
export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: portalKeys.notifications });
      qc.invalidateQueries({ queryKey: portalKeys.unreadCount });
    },
  });
}

/** Marquer toutes les notifications comme lues */
export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(ids.map(notificationsApi.markRead));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: portalKeys.notifications });
      qc.invalidateQueries({ queryKey: portalKeys.unreadCount });
    },
  });
}
