import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bell, Megaphone, CheckCheck, RefreshCcw } from "lucide-react";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";
import { AppShell } from "@/shared/components/layout/AppShell";
import { PageHeader } from "@/shared/components/layout/PageHeader";
import { Card } from "@/shared/components/ui/Card";
import { Button } from "@/shared/components/ui/Button";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { EmptyState } from "@/shared/components/ui/EmptyState";
import { useNotifications, useMarkRead, useMarkAllRead } from "@/features/portal/hooks/usePortal";
import { relativeTime } from "@/features/portal/utils";
import { cn } from "@/shared/lib/cn";

export const Route = createFileRoute("/student/messages")({
  component: () => (
    <ProtectedRoute roles={["ELEVE"]}>
      <AppShell><MessagesPage /></AppShell>
    </ProtectedRoute>
  ),
});

const TABS = [
  { id: "all",     label: "Tous" },
  { id: "unread",  label: "Non lus" },
  { id: "RAPPEL",  label: "Rappels" },
  { id: "ANNONCE", label: "Annonces" },
] as const;

function MessagesPage() {
  const { data: notifications, isLoading, error, refetch } = useNotifications();
  const markRead    = useMarkRead();
  const markAllRead = useMarkAllRead();
  const [tab, setTab] = useState<typeof TABS[number]["id"]>("all");

  const unreadCount = notifications?.filter((n) => !n.read).length ?? 0;

  const filtered = useMemo(() => {
    if (!notifications) return [];
    if (tab === "unread")  return notifications.filter((n) => !n.read);
    if (tab === "RAPPEL" || tab === "ANNONCE") return notifications.filter((n) => n.type === tab);
    return notifications;
  }, [notifications, tab]);

  function handleMarkRead(id: string) {
    markRead.mutate(id);
  }

  function handleMarkAllRead() {
    const ids = notifications?.filter((n) => !n.read).map((n) => n.id) ?? [];
    if (ids.length) markAllRead.mutate(ids);
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-7 w-40" />
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center py-16 gap-4 text-center">
        <p className="text-sm text-slate">Impossible de charger les messages.</p>
        <Button variant="secondary" size="sm" onClick={() => refetch()} icon={<RefreshCcw className="h-4 w-4" />}>
          Réessayer
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Messages"
        subtitle="Rappels et annonces"
        action={
          unreadCount > 0 ? (
            <Button variant="ghost" size="sm" onClick={handleMarkAllRead}
              loading={markAllRead.isPending}
              icon={<CheckCheck className="h-4 w-4" />}>
              Tout marquer lu
            </Button>
          ) : undefined
        }
      />

      <div className="mb-5 flex gap-1 overflow-x-auto rounded-lg bg-white p-1">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={cn(
              "flex flex-shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              tab === t.id ? "bg-navy-base text-white" : "text-slate hover:text-navy-base",
            )}
          >
            {t.label}
            {t.id === "unread" && unreadCount > 0 && (
              <span className={cn(
                "rounded-full px-1.5 text-[10px]",
                tab === t.id ? "bg-white/20" : "bg-rust text-white",
              )}>
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-7 w-7" />}
          title="Aucun message"
          description="Les rappels et annonces de l'administration apparaîtront ici."
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((n) => {
            const isReminder = n.type === "RAPPEL";
            return (
              <Card key={n.id}
                className={cn("cursor-pointer p-4 transition-colors hover:bg-slate-pale/30", !n.read && "bg-gold-pale/40")}
                onClick={() => !n.read && handleMarkRead(n.id)}
              >
                <div className="flex gap-3">
                  <span className={cn(
                    "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full",
                    isReminder ? "bg-gold-pale text-gold" : "bg-navy-pale text-navy-base",
                  )}>
                    {isReminder ? <Bell className="h-4 w-4" /> : <Megaphone className="h-4 w-4" />}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-navy-deep">{n.title}</h3>
                      {!n.read && <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-navy-base" />}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-sm text-ink">{n.body}</p>
                    <p className="mt-1 text-xs text-slate">{relativeTime(n.createdAt)}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
