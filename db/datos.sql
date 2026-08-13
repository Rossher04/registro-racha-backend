-- ============================================================
-- Datos de demostracion.
-- Ejecutar DESPUES de schema.sql, en el SQL Editor de Supabase.
--
-- Esta es la "insercion manual de datos para alargar la racha" que pide el
-- enunciado: la tabla racha.ingreso es la fuente de verdad, asi que agregar
-- renglones aqui alarga la racha que muestra el panel.
--
-- Contrasenia de los tres usuarios: demo1234
--
-- Las fechas se calculan relativas al dia de HOY en Guatemala, para que la
-- demostracion siga siendo valida sin importar cuando se ejecute.
-- (CURRENT_DATE a secas seria la fecha en UTC: seis horas adelantada.)
-- ============================================================

INSERT INTO racha.usuario (usuario, nombre, contrasenia) VALUES
  ('rocio',  'Rocio Chaj',     '$2a$10$D.u24Xg19jVpiAX.N.356uxmGSzeuGFibQZFgoHurA1ogpoCnMhL.'),
  ('carlos', 'Carlos Morales', '$2a$10$D.u24Xg19jVpiAX.N.356uxmGSzeuGFibQZFgoHurA1ogpoCnMhL.'),
  ('ana',    'Ana Lopez',      '$2a$10$D.u24Xg19jVpiAX.N.356uxmGSzeuGFibQZFgoHurA1ogpoCnMhL.')
ON CONFLICT (usuario) DO NOTHING;

-- ------------------------------------------------------------
-- rocio: racha viva de 6 dias que termina AYER  -> racha actual 6
--        + una corrida vieja de 9 dias          -> racha maxima 9
-- Al iniciar sesion hoy, la racha actual pasa a 7 (continuada).
-- ------------------------------------------------------------
INSERT INTO racha.ingreso (usuario_id, fecha)
SELECT u.id, ((NOW() AT TIME ZONE 'America/Guatemala')::date - d)
FROM racha.usuario u
CROSS JOIN unnest(ARRAY[1, 2, 3, 4, 5, 6,
                        20, 21, 22, 23, 24, 25, 26, 27, 28]) AS d
WHERE u.usuario = 'rocio'
ON CONFLICT (usuario_id, fecha) DO NOTHING;

-- ------------------------------------------------------------
-- carlos: corrida de 3 dias que termino hace 4 dias
--         -> racha actual 0 (rota), racha maxima 3
-- Al iniciar sesion hoy, la racha se REINICIA en 1.
-- ------------------------------------------------------------
INSERT INTO racha.ingreso (usuario_id, fecha)
SELECT u.id, ((NOW() AT TIME ZONE 'America/Guatemala')::date - d)
FROM racha.usuario u
CROSS JOIN unnest(ARRAY[4, 5, 6]) AS d
WHERE u.usuario = 'carlos'
ON CONFLICT (usuario_id, fecha) DO NOTHING;

-- ------------------------------------------------------------
-- ana: sin ingresos. Al iniciar sesion es su PRIMER ingreso -> racha 1.
-- ------------------------------------------------------------

-- Comprobacion rapida
-- SELECT u.usuario, count(i.*) AS ingresos, min(i.fecha), max(i.fecha)
-- FROM racha.usuario u LEFT JOIN racha.ingreso i ON i.usuario_id = u.id
-- GROUP BY u.usuario ORDER BY u.usuario;
