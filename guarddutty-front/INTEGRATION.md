# Intégration Frontend ↔ Backend

## Architecture de la couche API

```
src/
├── shared/lib/
│   ├── apiClient.ts      ← Fetch wrapper (JWT, 401 auto-logout)
│   └── queryClient.ts    ← TanStack Query config centralisée
│
├── features/
│   ├── auth/api/
│   │   └── auth.api.ts   ← POST /auth/login, PUT /auth/change-password
│   │
│   ├── portal/
│   │   ├── api/portal.api.ts     ← GET /portal/me, /current-duty, /planning, /my-duties
│   │   ├── hooks/usePortal.ts    ← Hooks TanStack Query (useMe, usePlanning, etc.)
│   │   └── types/index.ts        ← Types TypeScript miroir des DTOs backend
│   │
│   ├── notifications/api/
│   │   └── notifications.api.ts  ← GET/PUT /notifications, POST /notifications
│   │
│   └── admin/
│       ├── api/admin.api.ts      ← Tous les endpoints admin (students, groups, etc.)
│       ├── hooks/useAdmin.ts     ← Hooks TanStack Query admin
│       └── types/index.ts        ← Types TypeScript admin
```

## Variables d'environnement

```bash
# .env (développement)
VITE_API_URL=http://localhost:8080/api

# .env.production
VITE_API_URL=https://api.guerite.ecole-douane.bf/api
```

## Format de réponse attendu du backend

Toutes les réponses doivent suivre ce format :

```json
// Succès
{
  "success": true,
  "data": { ... },
  "message": "Opération réussie",
  "timestamp": "2026-05-15T09:00:00Z"
}

// Erreur
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Matricule ou mot de passe incorrect",
    "field": "matricule"  // optionnel, pour les erreurs de validation
  },
  "timestamp": "2026-05-15T09:00:00Z"
}
```

## Codes d'erreur gérés côté frontend

| Code | Situation | Comportement UI |
|------|-----------|-----------------|
| `TOKEN_EXPIRED` | JWT expiré (401) | Logout automatique + redirect /login |
| `ACCOUNT_DISABLED` | Compte suspendu (401) | Redirect /account-suspended |
| `INVALID_CREDENTIALS` | Mauvais mdp | Message sous le formulaire |
| `INVALID_CURRENT_PASSWORD` | Mauvais mdp actuel | Message sous le champ |
| `DUPLICATE_MATRICULE` | Matricule existant | Erreur sous le champ matricule |
| `GROUP_HAS_FUTURE_DUTIES` | Suppression groupe bloquée | Message informatif |
| `DUTY_NOT_CANCELLABLE` | Annulation créneau impossible | Toast erreur |

## Endpoints et hooks correspondants

### Auth
```
POST /api/auth/login           → authApi.login()
PUT  /api/auth/change-password → authApi.changePassword()
POST /api/auth/logout          → authApi.logout()
```

### Portail élève
```
GET /api/portal/me             → useMe()
GET /api/portal/current-duty   → useCurrentDuty()  [polling 30s]
GET /api/portal/my-duties      → useMyDuties()
GET /api/planning              → usePlanning()
GET /api/notifications         → useNotifications()
GET /api/notifications/unread-count → useUnreadCount()  [polling 30s]
PUT /api/notifications/:id/read → useMarkRead()
```

### Admin — Étudiants
```
GET    /api/students           → useStudents(filters)
GET    /api/students/:id       → useStudent(id)
POST   /api/students           → useCreateStudent()
PUT    /api/students/:id       → useUpdateStudent()
POST   /api/students/import    → useImportStudents()
```

### Admin — Groupes
```
GET    /api/groups             → useGroups(promotionId)
GET    /api/groups/:id         → useGroup(id)
POST   /api/groups             → useCreateGroup()
PUT    /api/groups/:id         → useUpdateGroupMembers()
DELETE /api/groups/:id         → useDeleteGroup()
POST   /api/groups/generate    → useGenerateGroups()
```

### Admin — Planning
```
GET    /api/planning           → useDuties(filters)
GET    /api/planning/:id       → useDuty(id)
POST   /api/planning/generate  → useGeneratePlanning()
PUT    /api/planning/:id/cancel → useCancelDuty()
```

### Admin — Settings
```
GET /api/settings?promotionId  → useSettings(promotionId)
PUT /api/settings?promotionId  → useUpdateSettings()
```

### Admin — Notifications
```
POST /api/notifications        → useSendNotification()
```

### Super Admin
```
GET    /api/promotions              → usePromotions()
GET    /api/promotions/:id/summary  → usePromotionSummary(id)
POST   /api/promotions              → useCreatePromotion()
GET    /api/admin/users             → useAdminUsers()
POST   /api/admin/users             → useCreateAdminUser()
GET    /api/admin/audit-logs        → useAuditLogs()
```

## Comment remplacer un mock par l'API réelle

Exemple pour la page des élèves (`admin.students.tsx`) :

**Avant (mock) :**
```tsx
import { STUDENTS } from "@/features/admin/mockData";

function StudentListPage() {
  const [students] = useState(STUDENTS);
  // ...
}
```

**Après (API réelle) :**
```tsx
import { useStudents, useToggleStudentStatus } from "@/features/admin/hooks/useAdmin";
import { SkeletonList } from "@/shared/components/ui/Skeleton";

function StudentListPage() {
  const [promoId, setPromoId] = useState<string | null>(null);
  const [search, setSearch]   = useState("");
  const [statut, setStatut]   = useState<"ALL" | "ACTIF" | "SUSPENDU">("ALL");

  const { data, isLoading } = useStudents({ promotionId: promoId ?? undefined, search, statut });
  const toggleStatus = useToggleStudentStatus();

  if (isLoading) return <SkeletonList rows={5} />;

  const students = data?.content ?? [];
  // ...
}
```

## CORS — Configuration Spring Boot requise

```java
// Dans SecurityConfig.java ou CorsConfig.java
@Configuration
public class CorsConfig {
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(
            "http://localhost:5173",        // Vite dev
            "https://guerite.ecole-douane.bf" // Production
        ));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }
}
```
