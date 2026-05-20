-- ══════════════════════════════════════════════════════
--  V1 : Table users — authentification et rôles
-- ══════════════════════════════════════════════════════

CREATE TABLE users (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    matricule           VARCHAR(50) NOT NULL UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    role                VARCHAR(20) NOT NULL CHECK (role IN ('ELEVE','ADMIN','SUPER_ADMIN')),
    is_active           BOOLEAN     NOT NULL DEFAULT TRUE,
    password_must_change BOOLEAN    NOT NULL DEFAULT FALSE,
    last_login          TIMESTAMP,
    created_at          TIMESTAMP   NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP   NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE users IS 'Comptes utilisateurs — élèves, admins, super-admins';
COMMENT ON COLUMN users.matricule IS 'Identifiant de connexion unique';
COMMENT ON COLUMN users.password_must_change IS 'Si TRUE : redirect obligatoire vers change-password';
