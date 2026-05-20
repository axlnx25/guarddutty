-- ══════════════════════════════════════════════════════════════
--  Guérite — Jeu de données de démonstration complet (idempotent)
--  À exécuter APRÈS le premier démarrage du backend (Flyway).
--
--  Usage :
--    psql -h localhost -U axlnx -d guerite_db -f scripts/seed-full-demo.sql
-- ══════════════════════════════════════════════════════════════

-- ── Comptes admin ─────────────────────────────────────────────
-- Mot de passe : Admin123!
INSERT INTO users (id, matricule, password_hash, role, is_active, password_must_change)
VALUES
  ('22222222-2222-2222-2222-222222222222', 'SUPERADMIN',
   '$2b$12$6.8R1T/6JV/AJ6F0emYwFuHjJApT8RCa9CiqmPGp3ZUnCZcg7nDpq', 'SUPER_ADMIN', true, false),
  ('33333333-3333-3333-3333-333333333333', 'ADMIN-01',
   '$2b$12$6.8R1T/6JV/AJ6F0emYwFuHjJApT8RCa9CiqmPGp3ZUnCZcg7nDpq', 'ADMIN', true, false)
ON CONFLICT (matricule) DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  is_active = true,
  password_must_change = false;

-- ── Promotion ─────────────────────────────────────────────────
INSERT INTO promotions (id, name, code, annee_scolaire, is_active)
VALUES ('11111111-1111-1111-1111-111111111111', 'Promotion Test 2026', 'PROMO-2026', '2025-2026', true)
ON CONFLICT (code) DO NOTHING;

INSERT INTO system_settings (promotion_id, start_hour, end_hour, slot_duration, group_size, alert_delay, planning_days)
VALUES ('11111111-1111-1111-1111-111111111111', '06:00', '18:00', 2, 4, 15, 30)
ON CONFLICT (promotion_id) DO NOTHING;

-- ── Élèves (mot de passe = matricule) ─────────────────────────
INSERT INTO users (id, matricule, password_hash, role, is_active, password_must_change)
VALUES
  ('44444444-4444-4444-4444-444444444401', '2026-001',
   '$2b$12$Nd6ACVfYqFs7cZmRtznIqeFugqIfcmWw/osC8YY7kA/1khjlVPw26', 'ELEVE', true, false),
  ('66666666-6666-6666-6666-666666666601', '2026-002',
   '$2b$12$Nd6ACVfYqFs7cZmRtznIqeFugqIfcmWw/osC8YY7kA/1khjlVPw26', 'ELEVE', true, false),
  ('66666666-6666-6666-6666-666666666602', '2026-003',
   '$2b$12$Nd6ACVfYqFs7cZmRtznIqeFugqIfcmWw/osC8YY7kA/1khjlVPw26', 'ELEVE', true, false),
  ('66666666-6666-6666-6666-666666666603', '2026-004',
   '$2b$12$Nd6ACVfYqFs7cZmRtznIqeFugqIfcmWw/osC8YY7kA/1khjlVPw26', 'ELEVE', true, false)
ON CONFLICT (matricule) DO UPDATE SET
  password_hash = EXCLUDED.password_hash,
  is_active = true,
  password_must_change = false;

INSERT INTO students (id, user_id, promotion_id, nom, prenom, statut)
VALUES
  ('44444444-4444-4444-4444-444444444444', '44444444-4444-4444-4444-444444444401', '11111111-1111-1111-1111-111111111111', 'OUEDRAOGO', 'Aminata', 'ACTIF'),
  ('77777777-7777-7777-7777-777777777701', '66666666-6666-6666-6666-666666666601', '11111111-1111-1111-1111-111111111111', 'KABORE', 'Ibrahim', 'ACTIF'),
  ('77777777-7777-7777-7777-777777777702', '66666666-6666-6666-6666-666666666602', '11111111-1111-1111-1111-111111111111', 'SAWADOGO', 'Fatim', 'ACTIF'),
  ('77777777-7777-7777-7777-777777777703', '66666666-6666-6666-6666-666666666603', '11111111-1111-1111-1111-111111111111', 'ZONGO', 'Moussa', 'ACTIF')
ON CONFLICT DO NOTHING;

-- ── Groupe A ──────────────────────────────────────────────────
INSERT INTO groups (id, promotion_id, name, size, is_active)
VALUES ('55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'Groupe A', 4, true)
ON CONFLICT (promotion_id, name) DO NOTHING;

INSERT INTO group_members (id, group_id, student_id)
VALUES
  ('88888888-8888-8888-8888-888888888801', '55555555-5555-5555-5555-555555555555', '44444444-4444-4444-4444-444444444444'),
  ('88888888-8888-8888-8888-888888888802', '55555555-5555-5555-5555-555555555555', '77777777-7777-7777-7777-777777777701'),
  ('88888888-8888-8888-8888-888888888803', '55555555-5555-5555-5555-555555555555', '77777777-7777-7777-7777-777777777702'),
  ('88888888-8888-8888-8888-888888888804', '55555555-5555-5555-5555-555555555555', '77777777-7777-7777-7777-777777777703')
ON CONFLICT DO NOTHING;

-- ── Créneaux (dates relatives à aujourd'hui) ──────────────────
INSERT INTO duties (id, promotion_id, group_id, date, start_time, end_time, status)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555',
   CURRENT_DATE - 1, '06:00', '08:00', 'TERMINEE'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', '11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555',
   CURRENT_DATE, '06:00', '20:00', 'EN_COURS'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003', '11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555',
   CURRENT_DATE + 1, '08:00', '10:00', 'PLANIFIEE'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004', '11111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555',
   CURRENT_DATE + 3, '10:00', '12:00', 'PLANIFIEE')
ON CONFLICT (id) DO UPDATE SET
  date = EXCLUDED.date,
  start_time = EXCLUDED.start_time,
  end_time = EXCLUDED.end_time,
  status = EXCLUDED.status;

-- ── Affectations Nord / Sud ───────────────────────────────────
INSERT INTO side_assignments (id, duty_id, student_id, side) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '44444444-4444-4444-4444-444444444444', 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '77777777-7777-7777-7777-777777777701', 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '77777777-7777-7777-7777-777777777702', 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0004', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', '77777777-7777-7777-7777-777777777703', 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0005', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', '44444444-4444-4444-4444-444444444444', 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0006', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', '77777777-7777-7777-7777-777777777701', 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0007', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', '77777777-7777-7777-7777-777777777702', 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0008', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', '77777777-7777-7777-7777-777777777703', 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0009', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003', '44444444-4444-4444-4444-444444444444', 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0010', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003', '77777777-7777-7777-7777-777777777701', 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0011', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003', '77777777-7777-7777-7777-777777777702', 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0012', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003', '77777777-7777-7777-7777-777777777703', 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0013', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004', '44444444-4444-4444-4444-444444444444', 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0014', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004', '77777777-7777-7777-7777-777777777701', 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0015', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004', '77777777-7777-7777-7777-777777777702', 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0016', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004', '77777777-7777-7777-7777-777777777703', 'NORTH')
ON CONFLICT DO NOTHING;

-- ── Notifications de démo ─────────────────────────────────────
INSERT INTO notifications (id, title, message, type, recipient_scope, promotion_id, created_at, updated_at)
VALUES
  ('cccccccc-cccc-cccc-cccc-cccccccc0001',
   'Rappel permanence',
   'Votre prochaine permanence est demain à 08h00. Présentez-vous 10 minutes avant.',
   'RAPPEL', 'PROMOTION', '11111111-1111-1111-1111-111111111111', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours'),
  ('cccccccc-cccc-cccc-cccc-cccccccc0002',
   'Information école',
   'Réunion de promotion vendredi à 14h en amphithéâtre.',
   'ANNONCE', 'ALL', NULL, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day')
ON CONFLICT DO NOTHING;
