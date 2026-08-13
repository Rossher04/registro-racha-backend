-- ============================================================
-- Parcial 1 — Arquitectura de Sistemas
-- Registro de racha de dias consecutivos de inicio de sesion
-- PostgreSQL / Supabase
-- ============================================================

CREATE SCHEMA IF NOT EXISTS racha;

-- ------------------------------------------------------------
-- usuario
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS racha.usuario (
    id           SERIAL PRIMARY KEY,
    usuario      VARCHAR(50)  NOT NULL UNIQUE,
    nombre       VARCHAR(120) NOT NULL,
    contrasenia  VARCHAR(120) NOT NULL,
    creado_en    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- ingreso  (un renglon por usuario y dia calendario)
-- Es la fuente de verdad de la racha: insertar filas aqui
-- manualmente alarga la racha del usuario.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS racha.ingreso (
    id          SERIAL PRIMARY KEY,
    usuario_id  INTEGER   NOT NULL REFERENCES racha.usuario (id) ON DELETE CASCADE,
    fecha       DATE      NOT NULL,
    creado_en   TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ingreso_usuario_fecha UNIQUE (usuario_id, fecha)
);

-- Indice solo sobre la FK (NO crear indices sobre columnas UNIQUE:
-- TypeORM con synchronize los intenta borrar y truena).
CREATE INDEX IF NOT EXISTS idx_ingreso_usuario ON racha.ingreso (usuario_id);
