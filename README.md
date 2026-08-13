# registro-racha-backend

API REST que registra la **racha de dias consecutivos** en que un usuario inicia sesion.
Parcial 1 — Arquitectura de Sistemas.

- **Stack:** NestJS + TypeORM + PostgreSQL (Supabase)
- **Despliegue:** Render
- **Frontend:** https://github.com/Rossher04/registro-racha-fronted

## Regla de negocio

Por cada inicio de sesion exitoso el sistema determina si el usuario tambien inicio
sesion el **dia calendario anterior**:

| Situacion | Resultado |
|---|---|
| Hubo ingreso ayer | la racha continua y se incrementa |
| No hubo ingreso ayer | la racha se reinicia en 1 |
| Ya habia ingreso hoy | la racha no cambia |

La racha **no se guarda como columna**: se deriva de la tabla `racha.ingreso`
(un renglon por usuario y dia). Esto es intencional — asi, insertar filas
manualmente en la base de datos alarga la racha de verdad y el panel lo refleja
de inmediato.

- **Racha actual:** dias consecutivos que terminan hoy o ayer. Si el ultimo
  ingreso es anterior a ayer, la racha ya se rompio y vale 0.
- **Racha maxima:** la corrida de dias consecutivos mas larga de todo el historial.
- **Zona horaria:** `America/Guatemala` fija. Render corre en UTC; sin esto, entre
  las 18:00 y la medianoche el servidor contaria el dia siguiente.

## Arquitectura en capas

```
src/
  comun/       fecha.util.ts, racha.calculadora.ts (logica pura), salud.controller.ts
  usuarios/    entity -> module -> controller -> service -> repositorio TypeORM
  ingresos/    idem
  sesiones/    login: orquesta usuarios + ingresos + rachas
  rachas/      panel individual y panel general
```

## Endpoints

| Metodo | Ruta | Descripcion | Codigos |
|---|---|---|---|
| GET | `/salud` | healthcheck (despierta Render) | 200 |
| POST | `/usuarios` | crear usuario | 201 · 400 · 409 |
| GET | `/usuarios` | listar usuarios | 200 |
| GET | `/usuarios/:id` | detalle | 200 · 404 |
| POST | `/sesiones/ingresar` | iniciar sesion y actualizar racha | 200 · 400 · 401 |
| GET | `/rachas` | panel de todos los usuarios | 200 |
| GET | `/rachas/:usuario` | panel de un usuario | 200 · 404 |
| GET | `/ingresos/:usuario` | historial de ingresos | 200 · 404 |
| POST | `/ingresos` | alta manual de un ingreso en una fecha | 201 · 400 · 404 · 409 |

Ejemplo de respuesta de `POST /sesiones/ingresar`:

```json
{
  "mensaje": "Tambien iniciaste sesion ayer: la racha continua y se incrementa.",
  "resultado": "continuada",
  "ultimoIngresoPrevio": "2026-08-11",
  "usuario": "rocio",
  "nombre": "Rocio Chaj",
  "rachaActual": 7,
  "rachaMaxima": 9,
  "ultimoIngreso": "2026-08-12",
  "totalIngresos": 16,
  "ingresoHoy": true,
  "hoy": "2026-08-12",
  "zonaHoraria": "America/Guatemala"
}
```

## Base de datos

`db/schema.sql` crea el schema `racha` con las tablas `usuario` e `ingreso`
(`UNIQUE (usuario_id, fecha)` impide dos ingresos el mismo dia).
`db/datos.sql` carga tres usuarios de prueba (contrasenia `demo1234`) con
historiales distintos.

## Correr en local

```bash
npm install
cp .env.example .env   # y llenar las variables
npm run start:dev
```

## Variables de entorno

La conexion admite dos formas. Si `DATABASE_URL` esta definida se usa esa y se
ignoran las `DB_*` de conexion:

```
DATABASE_URL=postgresql://usuario:contrasenia@host:6543/postgres
```

o bien, sueltas:

```
DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE
```

Y en ambos casos: `PORT`, `DB_SCHEMA`, `DB_SYNCHRONIZE`, `DB_LOGGING`, `DB_SSL`,
`FRONTEND_URL`.

- `DB_SYNCHRONIZE=false` siempre: el schema se crea con el script SQL.
- `DB_SSL` solo se desactiva con el valor literal `false`; Supabase exige SSL.
- `FRONTEND_URL` es la URL de Vercel y controla el CORS. Si esta vacia se acepta
  cualquier origen (comodo en local, no en produccion).
- `PORT` la inyecta Render: no hay que definirla ahi.

Al arrancar, la aplicacion imprime a que host se esta conectando (sin la
contrasenia). Si falta la configuracion falla de una con un mensaje explicito en
lugar de intentar `localhost:5432` y morir con `ECONNREFUSED`.
