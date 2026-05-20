# Guérite — Backend Spring Boot

## Stack
- Spring Boot 3.4.5 · Java 21
- PostgreSQL 16 · Flyway
- Spring Security · JWT (JJWT 0.12.7)
- MapStruct 1.6.3 · Lombok
- Apache POI 5.4.1 (Excel) · Flying Saucer (PDF)

## Démarrage rapide

```bash
# 1. Démarrer PostgreSQL
docker compose up -d

# 2. Copier les variables d'environnement
cp .env.example .env

# 3. Lancer le backend
./mvnw spring-boot:run
```

L'API est disponible sur `http://localhost:8080/api`

## Structure des packages

```
com.douane.guarddutty/
├── shared/          → Base commune (DTOs, exceptions, config, enums)
├── auth/            → JWT, SecurityConfig, login/logout
├── promotions/      → CRUD promotions (Super Admin)
├── students/        → CRUD élèves + import Excel
├── groups/          → Groupes + génération automatique
├── scheduling/      → Génération du planning (moteur principal)
├── rotation/        → Affectation Nord/Sud (RotationService)
├── notifications/   → Rappels automatiques + annonces admin
├── portal/          → API dédiée élève (sans matricule)
├── settings/        → Configuration par promotion
├── admin/           → Gestion admins + audit
└── export/          → Export Excel/PDF
```

## Migrations Flyway

| Fichier | Contenu |
|---------|---------|
| V1  | users |
| V2  | promotions |
| V3  | students |
| V4  | groups |
| V5  | group_members |
| V6  | system_settings |
| V7  | duties (+ ENUM duty_status) |
| V8  | side_assignments (+ ENUM guard_side) |
| V9  | notifications + notification_reads |
| V10 | import_logs |
| V11 | audit_logs (JSONB) |
| V12 | vue v_current_duty |

## Règle de confidentialité critique

Le `PortalService` (routes `/portal/**`) ne renvoie **jamais** le matricule
dans les réponses élève — uniquement `nom` + `prenom` + `studentId`.

## Codes d'erreur — attendus par le frontend

| Code | HTTP | Situation |
|------|------|-----------|
| INVALID_CREDENTIALS | 401 | Mauvais matricule/mdp |
| ACCOUNT_DISABLED | 401 | Compte suspendu |
| TOKEN_EXPIRED | 401 | JWT expiré |
| INVALID_CURRENT_PASSWORD | 400 | Mauvais mdp actuel |
| DUPLICATE_MATRICULE | 409 | Matricule déjà pris |
| GROUP_HAS_FUTURE_DUTIES | 409 | Suppression groupe bloquée |
| DUTY_NOT_CANCELLABLE | 422 | Créneau non annulable |
| PROMOTION_NO_CONFIG | 422 | Pas de settings pour la promo |

## Format de réponse standard

```json
// Succès
{ "success": true, "data": {...}, "timestamp": "..." }

// Erreur
{ "success": false, "error": { "code": "...", "message": "...", "field": "..." }, "timestamp": "..." }
```
