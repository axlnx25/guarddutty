# Guérite — Gestion des permanences

Application web de gestion des **permanences de guérite** pour l'École de Douane du Burkina Faso.

Elle permet de planifier les créneaux, gérer les groupes d'élèves, affecter les postes Nord/Sud, envoyer des notifications et consulter un portail dédié à chaque rôle (élève, admin, super admin).

---

## Structure du projet

```
gestion_de_permance/
├── guarddutty-back/     # API REST — Spring Boot 3 + PostgreSQL
└── guarddutty-front/    # Interface web — React + TanStack Router
```

| Composant | Technologie | Port par défaut |
|-----------|-------------|-----------------|
| Backend   | Java 21, Spring Boot 3.4, Flyway, JWT | **8080** |
| Frontend  | React, Vite, TanStack Router/Query | **5173** |
| Base de données | PostgreSQL 16 (Docker) | **5432** |

---

## Prérequis

Installez les outils suivants sur votre machine :

| Outil | Version minimale | Vérification |
|-------|------------------|--------------|
| **Java JDK** | 21 | `java -version` |
| **Node.js** | 18+ (20 recommandé) | `node -version` |
| **npm** | 9+ | `npm -version` |
| **Docker** + **Docker Compose** | récent | `docker compose version` |
| **Git** | — | `git --version` |

> Le backend inclut le wrapper Maven (`./mvnw`) — Maven n'a pas besoin d'être installé séparément.

---

## Installation et démarrage

### 1. Cloner le dépôt

```bash
git clone <URL_DU_DEPOT>
cd gestion_de_permance
```

### 2. Démarrer PostgreSQL

```bash
cd guarddutty-back
docker compose up -d
```

Attendez que le conteneur soit prêt :

```bash
docker compose ps
```

Paramètres de connexion (définis dans `docker-compose.yml`) :

| Paramètre | Valeur |
|-----------|--------|
| Hôte | `localhost` |
| Port | `5432` |
| Base | `guerite_db` |
| Utilisateur | `axlnx` |
| Mot de passe | `1234@Maman` |

### 3. Configurer le backend (optionnel)

Le backend fonctionne sans fichier `.env` grâce aux valeurs par défaut dans `application.yaml`. Pour personnaliser :

```bash
cd guarddutty-back
cp .env.example .env
# Éditez .env si nécessaire — alignez DB_USER/DB_PASS sur docker-compose
```

### 4. Lancer le backend (première fois = migrations Flyway)

```bash
cd guarddutty-back
./mvnw spring-boot:run
```

Au premier démarrage, Flyway crée automatiquement le schéma de la base. Attendez le message :

```
Tomcat started on port 8080 (http) with context path '/api'
```

L'API est disponible sur : **http://localhost:8080/api**

Vérification rapide :

```bash
curl http://localhost:8080/api/actuator/health
# → {"status":"UP"}
```

### 5. Charger les données de démonstration

Dans un **nouveau terminal**, une fois le backend démarré au moins une fois :

```bash
cd guarddutty-back
PGPASSWORD='1234@Maman' psql -h localhost -U axlnx -d guerite_db -f scripts/seed-full-demo.sql
```

Ce script est **idempotent** : vous pouvez le relancer sans casser la base. Il crée promotion, élèves, groupes, créneaux et comptes admin.

### 6. Configurer et lancer le frontend

```bash
cd guarddutty-front
cp .env.example .env
npm install
npm run dev -- --port 5173 --strictPort
```

> **Important :** forcez le port **5173** pour éviter un conflit avec l'API backend (8080).

L'application est accessible sur : **http://localhost:5173**

---

## Récapitulatif des commandes

Ouvrez **3 terminaux** :

```bash
# Terminal 1 — Base de données
cd guarddutty-back && docker compose up -d

# Terminal 2 — Backend
cd guarddutty-back && ./mvnw spring-boot:run

# Terminal 3 — Frontend
cd guarddutty-front && npm run dev -- --port 5173 --strictPort
```

Pour recharger les données de démo :

```bash
cd guarddutty-back
PGPASSWORD='1234@Maman' psql -h localhost -U axlnx -d guerite_db -f scripts/seed-full-demo.sql
```

---

## Comptes de démonstration

La connexion se fait avec le **matricule** (pas l'e-mail).

| Rôle | Matricule | Mot de passe | Interface |
|------|-----------|--------------|-----------|
| **Super Admin** | `SUPERADMIN` | `Admin123!` | `/superadmin/dashboard` |
| **Admin** | `ADMIN-01` | `Admin123!` | `/admin/dashboard` |
| **Élève** | `2026-001` | `2026-001` | Portail élève |
| **Élève** | `2026-002` | `2026-002` | Portail élève |
| **Élève** | `2026-003` | `2026-003` | Portail élève |
| **Élève** | `2026-004` | `2026-004` | Portail élève |

**Règle élève :** le mot de passe est identique au matricule.

**Données incluses :** promotion `PROMO-2026`, groupe `Groupe A` (4 élèves), créneaux passés/en cours/planifiés, notifications de test.

---

## URLs utiles

| Service | URL |
|---------|-----|
| Application (frontend) | http://localhost:5173 |
| Page de connexion | http://localhost:5173/login |
| API backend | http://localhost:8080/api |
| Santé de l'API | http://localhost:8080/api/actuator/health |

---

## Rôles et fonctionnalités

### Élève
- **Accueil** — prochaine permanence, statistiques
- **Planning** — créneaux de la promotion
- **Historique** — permanences passées
- **Messages** — notifications reçues
- **Permanence** — vue **en direct** de la guérite (qui est posté Nord/Sud **maintenant**)

> La page **Permanence** n'affiche des données que lorsqu'un créneau est au statut `EN_COURS`. En dehors des horaires actifs, le message « Aucune permanence en cours » est normal.

### Admin
- Gestion des élèves, groupes, planning, messages, exports, configuration, audit

### Super Admin
- Gestion des promotions et des comptes administrateurs

---

## Dépannage

### Le backend ne démarre pas — « Adresse déjà utilisée » (port 8080)

Un autre processus (souvent le frontend) occupe le port 8080.

```bash
# Identifier le processus
ss -tlnp | grep 8080

# Relancer le frontend explicitement sur 5173
cd guarddutty-front
npm run dev -- --port 5173 --strictPort
```

### Erreur de connexion à PostgreSQL

```bash
cd guarddutty-back
docker compose ps          # le conteneur guerite_db doit être "healthy" ou "running"
docker compose logs postgres
docker compose up -d       # redémarrer si nécessaire
```

### « Impossible de charger la guérite » (page Permanence)

1. Vérifiez que le backend tourne : `curl http://localhost:8080/api/actuator/health`
2. Vérifiez que `guarddutty-front/.env` contient : `VITE_API_URL=http://localhost:8080/api`
3. Rechargez les données de démo (voir commande ci-dessus)

### « Matricule ou mot de passe incorrect »

- Utilisez le **matricule** exact (ex. `2026-001`, pas l'UUID)
- Relancez le script `seed-full-demo.sql` pour réinitialiser les mots de passe

### Page Permanence vide (« Aucune permanence en cours »)

Aucun créneau n'est actuellement `EN_COURS`. Relancez le seed pour recréer un créneau du jour :

```bash
PGPASSWORD='1234@Maman' psql -h localhost -U axlnx -d guerite_db -f guarddutty-back/scripts/seed-full-demo.sql
```

---

## Tests backend

```bash
cd guarddutty-back
./mvnw test
```

---

## Documentation complémentaire

| Fichier | Contenu |
|---------|---------|
| `guarddutty-back/README.md` | Architecture backend, migrations Flyway, codes d'erreur API |
| `guarddutty-front/INTEGRATION.md` | Contrat API frontend ↔ backend |
| `guarddutty-back/scripts/seed-full-demo.sql` | Jeu de données de démonstration complet |

---

## Licence / contact

Projet interne — École de Douane du Burkina Faso.

Pour toute question technique, contactez l'équipe de développement du projet.
