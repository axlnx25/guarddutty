-- Données de démo Guérite (idempotent) — promotion PROMO-2026
-- Exécuter : psql -h localhost -U axlnx -d guerite_db -f scripts/seed-demo-data.sql

\set promo_id '11111111-1111-1111-1111-111111111111'
\set group_id '55555555-5555-5555-5555-555555555555'

-- Groupe A
INSERT INTO groups (id, promotion_id, name, size, is_active)
VALUES (:'group_id'::uuid, :'promo_id'::uuid, 'Groupe A', 4, true)
ON CONFLICT (promotion_id, name) DO NOTHING;

-- Élèves supplémentaires (mdp = matricule)
INSERT INTO users (id, matricule, password_hash, role, is_active, password_must_change)
VALUES
  ('66666666-6666-6666-6666-666666666601', '2026-002',
   '$2b$12$Nd6ACVfYqFs7cZmRtznIqeFugqIfcmWw/osC8YY7kA/1khjlVPw26', 'ELEVE', true, false),
  ('66666666-6666-6666-6666-666666666602', '2026-003',
   '$2b$12$Nd6ACVfYqFs7cZmRtznIqeFugqIfcmWw/osC8YY7kA/1khjlVPw26', 'ELEVE', true, false),
  ('66666666-6666-6666-6666-666666666603', '2026-004',
   '$2b$12$Nd6ACVfYqFs7cZmRtznIqeFugqIfcmWw/osC8YY7kA/1khjlVPw26', 'ELEVE', true, false)
ON CONFLICT (matricule) DO NOTHING;

INSERT INTO students (id, user_id, promotion_id, nom, prenom, statut)
VALUES
  ('77777777-7777-7777-7777-777777777701', '66666666-6666-6666-6666-666666666601', :'promo_id'::uuid, 'KABORE', 'Ibrahim', 'ACTIF'),
  ('77777777-7777-7777-7777-777777777702', '66666666-6666-6666-6666-666666666602', :'promo_id'::uuid, 'SAWADOGO', 'Fatim', 'ACTIF'),
  ('77777777-7777-7777-7777-777777777703', '66666666-6666-6666-6666-666666666603', :'promo_id'::uuid, 'ZONGO', 'Moussa', 'ACTIF')
ON CONFLICT DO NOTHING;

-- Membres du groupe (dont 2026-001)
INSERT INTO group_members (id, group_id, student_id)
VALUES
  ('88888888-8888-8888-8888-888888888801', :'group_id'::uuid, '44444444-4444-4444-4444-444444444444'),
  ('88888888-8888-8888-8888-888888888802', :'group_id'::uuid, '77777777-7777-7777-7777-777777777701'),
  ('88888888-8888-8888-8888-888888888803', :'group_id'::uuid, '77777777-7777-7777-7777-777777777702'),
  ('88888888-8888-8888-8888-888888888804', :'group_id'::uuid, '77777777-7777-7777-7777-777777777703')
ON CONFLICT DO NOTHING;

-- Créneaux (dates relatives à aujourd'hui)
INSERT INTO duties (id, promotion_id, group_id, date, start_time, end_time, status)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001', :'promo_id'::uuid, :'group_id'::uuid,
   CURRENT_DATE - 1, '06:00', '08:00', 'TERMINEE'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002', :'promo_id'::uuid, :'group_id'::uuid,
   CURRENT_DATE, '06:00', '20:00', 'EN_COURS'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003', :'promo_id'::uuid, :'group_id'::uuid,
   CURRENT_DATE + 1, '08:00', '10:00', 'PLANIFIEE'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004', :'promo_id'::uuid, :'group_id'::uuid,
   CURRENT_DATE + 3, '10:00', '12:00', 'PLANIFIEE')
ON CONFLICT DO NOTHING;

-- Affectations Nord / Sud
INSERT INTO side_assignments (id, duty_id, student_id, side) VALUES
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0001'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0002'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001'::uuid, '77777777-7777-7777-7777-777777777701'::uuid, 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0003'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001'::uuid, '77777777-7777-7777-7777-777777777702'::uuid, 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0004'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0001'::uuid, '77777777-7777-7777-7777-777777777703'::uuid, 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0005'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0006'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002'::uuid, '77777777-7777-7777-7777-777777777701'::uuid, 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0007'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002'::uuid, '77777777-7777-7777-7777-777777777702'::uuid, 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0008'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0002'::uuid, '77777777-7777-7777-7777-777777777703'::uuid, 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0009'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0010'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003'::uuid, '77777777-7777-7777-7777-777777777701'::uuid, 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0011'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003'::uuid, '77777777-7777-7777-7777-777777777702'::uuid, 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0012'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0003'::uuid, '77777777-7777-7777-7777-777777777703'::uuid, 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0013'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004'::uuid, '44444444-4444-4444-4444-444444444444'::uuid, 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0014'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004'::uuid, '77777777-7777-7777-7777-777777777701'::uuid, 'NORTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0015'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004'::uuid, '77777777-7777-7777-7777-777777777702'::uuid, 'SOUTH'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbb0016'::uuid, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaa0004'::uuid, '77777777-7777-7777-7777-777777777703'::uuid, 'NORTH')
ON CONFLICT DO NOTHING;

-- Notifications de démo
INSERT INTO notifications (id, title, message, type, recipient_scope, promotion_id, created_at, updated_at)
VALUES
  ('cccccccc-cccc-cccc-cccc-cccccccc0001',
   'Rappel permanence',
   'Votre prochaine permanence est demain à 08h00. Présentez-vous 10 minutes avant.',
   'RAPPEL', 'PROMOTION', :'promo_id'::uuid, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '2 hours'),
  ('cccccccc-cccc-cccc-cccc-cccccccc0002',
   'Information école',
   'Réunion de promotion vendredi à 14h en amphithéâtre.',
   'ANNONCE', 'ALL', NULL, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day')
ON CONFLICT DO NOTHING;
