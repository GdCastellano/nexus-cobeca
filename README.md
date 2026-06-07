# 🧠 Nexus · COBECA — El Cerebro Organizacional

> Plataforma de **inteligencia organizacional de ciclo cerrado** para el grupo **COBECA** y su red de **Farmacias SAAS**. Resuelve el **Reto 3** del hackatón: *centralizar el poder de los datos*.

![Landing](docs/screenshots/landing.png)

Nexus opera en dos frentes:

- **Oráculo 24/7** — un chat conversacional (móvil-first) para cada colaborador, con **enrutamiento híbrido**: las preguntas de *normativa* se responden por **RAG** sobre los manuales de COBECA; las de *dato personal* ("¿cuántos días de vacaciones tengo?") se extraen por **consulta SQL exacta** (cero alucinación).
- **Inteligencia ejecutiva** — un panel que convierte cada interacción en **métricas predictivas** de retención de talento (modelo de churn) y cumplimiento sanitario, cerrando el ciclo: *consulta → diagnóstico IA → acción → micro-encuesta → recomendación*.

---

## ✨ Qué lo hace diferente

| | |
|---|---|
| **Router Agent híbrido** | La IA decide entre **RAG** (políticas) y **SQL exacto** (datos). No inventa cifras. |
| **Músculo de datos real** | Pandas + scikit-learn (**RandomForest, ~0.80 accuracy**) calculando riesgo de fuga, con notebook de análisis incluido. |
| **Ciclo cerrado** | De la consulta del empleado a la recomendación de mejora para la sucursal — todo trazado. |
| **Diseño "Editorial Pharma"** | Modo oscuro cálido, tipografía editorial (Fraunces), cero estética genérica. |
| **Listo para producción** | LLM real (Gemini) con fallback; Supabase local → cloud; contratos n8n — sin reescritura. |

## 📸 Vistas

| Dashboard ejecutivo | Centro de Comando | Oráculo |
|---|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Comando](docs/screenshots/comando.png) | ![Oráculo](docs/screenshots/oraculo.png) |

---

## 🏗️ Arquitectura

```
            ┌──────────────────────────────────────────────┐
  Empleado  │                  FRONTEND                     │
  ───chat──▶│        Next.js 16 · "Editorial Pharma"        │
            │  /oraculo /comando /historial /dashboard      │
            └───┬───────────────┬───────────────────┬───────┘
                │ SQL/REST       │ HTTP              │ webhooks
                ▼                ▼                   ▼
        ┌──────────────┐  ┌─────────────┐   ┌──────────────┐
        │  Supabase    │  │  Analytics  │   │     n8n      │
        │ Postgres+RAG │  │ FastAPI+ML  │   │ orquestación │
        └──────────────┘  └─────────────┘   └──────────────┘
```

| Subsistema | Carpeta | Stack |
|------------|---------|-------|
| Base de datos | `database/` | Supabase CLI (Postgres 15 + pgvector) |
| Motor analítico | `backend-analytics/` | FastAPI + Pandas + NumPy + scikit-learn |
| Frontend | `frontend/` | Next.js 16 + Tailwind v4 + shadcn/ui + Recharts |
| Orquestación | `n8n/` | n8n (Docker) + contratos JSON |

## 🔌 Puertos

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Supabase API | http://127.0.0.1:55321 |
| Supabase Studio | http://127.0.0.1:55323 |
| Analytics (FastAPI) | http://127.0.0.1:8008 |
| n8n | http://localhost:5678 |

> Nexus usa el rango de puertos **553xx** (no el default de Supabase) y **8008** para analytics, para convivir con otros servicios locales.

---

## 🚀 Cómo correrlo (local)

**Requisitos:** Docker Desktop (corriendo), Node 20+, Python 3.12+ (funciona con 3.14).

```bash
# 1) Base de datos — levanta Supabase local y aplica migraciones + seed
cd database
npx supabase start -x storage-api,imgproxy,realtime,edge-runtime,logflare,vector,supavisor
npx supabase db reset        # aplica migraciones + seed (50 empleados, 40 casos)
#  -> copia la 'publishable key' y 'secret key' que imprime el start
```

Crea `frontend/.env.local` (usa `.env.example` como plantilla) con las keys que imprimió Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:55321
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
ANALYTICS_URL=http://127.0.0.1:8008
GEMINI_API_KEY=            # vacío = fallback determinista (la demo funciona sin key)
GEMINI_MODEL=gemini-2.0-flash
N8N_WEBHOOK_BASE=          # vacío = endpoints mock internos
```

```bash
# 2) Motor analítico (Python)
cd ../backend-analytics
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt          # Windows  (Unix: .venv/bin/pip)
.venv\Scripts\uvicorn app.main:app --port 8008

# 3) Frontend
cd ../frontend
npm install
npm run dev                                             # http://localhost:3000

# 4) (opcional) n8n
docker compose up -d n8n                                # http://localhost:5678
```

### Workflow de n8n (ciclo cerrado completo)

`n8n/workflows/oraculo-ciclo-cerrado.json` orquesta **4 flujos** (verificado: importa sin errores con `n8n import:workflow`):

1. **Intake del Oráculo** — webhook multicanal → resuelve con el Router Híbrido de Nexus → **escala automáticamente** los casos con sentimiento negativo a un supervisor.
2. **Acciones del operador** — webhook → registra en Nexus → **Switch** por tipo de acción (Crear Ticket / Notificar Supervisor / Aprobar y Archivar → dispara encuesta).
3. **Cierre → micro-encuesta CSAT** — webhook → registra el envío (+ nodo Email SMTP desactivado, listo para conectar credenciales).
4. **Sincronización predictiva** — Schedule Trigger (cada 6h) → `POST /api/sync-riesgo`: recalcula el riesgo de fuga de toda la plantilla con el modelo Python y lo persiste (loop **ML → BD**), alimentando el dashboard con métricas reales.

Importar: en la UI de n8n (http://localhost:5678) → *Import from File* → `n8n/workflows/oraculo-ciclo-cerrado.json`. Los payloads exactos de cada webhook están en `n8n/n8n-contracts.json`. Define `NEXUS_FRONTEND_URL` (ya configurado en `docker-compose.yml`) para que n8n alcance al frontend.

## ✅ Tests

```bash
cd backend-analytics && .venv\Scripts\python -m pytest    # 7 tests (features, modelo, API)
cd frontend && npm test                                   # vitest (router de intención)
cd frontend && npm run build                              # build de producción
```

## 📁 Estructura

```
nexus-cobeca/
├── database/            # Supabase: migraciones, vistas, seed (+ generador)
├── backend-analytics/   # FastAPI + churn model + notebook analisis_churn.ipynb
├── frontend/            # Next.js (App Router) — 5 pantallas + API routes
├── n8n/                 # contratos JSON + workflow starter + docker-compose
├── docs/                # spec, plan, pitch, screenshots
└── docker-compose.yml
```

## 📦 Entregables

- Código del monorepo.
- `backend-analytics/notebook/analisis_churn.ipynb` — análisis de datos (EDA + modelo).
- `n8n/n8n-contracts.json` + workflow.
- `docs/pitch.md` — Problema / Solución / Funcionamiento / Impacto.

## 🔐 Nota de seguridad (alcance MVP)

El MVP corre en local con **sesión simulada** (sin autenticación), por diseño. Los endpoints `/api/n8n/*` son mocks locales. Para producción: Supabase Auth + verificación de scope por caso + validación HMAC (`x-nexus-signature`) en los webhooks — documentado en `n8n/n8n-contracts.json` y `docs/pitch.md`.

## 🛠️ Enchufe el día del evento (sin reescritura)

1. `GEMINI_API_KEY` → Oráculo con LLM real.
2. `cd database && npx supabase link --project-ref <ref> && npx supabase db push` → Supabase cloud.
3. `N8N_WEBHOOK_BASE` → n8n real (los route handlers reenvían en vez de mockear).

---

## 🧭 Estado y pendientes (para el equipo)

**Funcionando (real):** BD + seed, analítica + notebook, 5 pantallas, router híbrido RAG/SQL, n8n (4 flujos), loop ML→BD (`/api/sync-riesgo`), repo.

**Pendiente / aún stub**, ordenado por impacto en la rúbrica:

| # | Brecha | Estado hoy | Impacto |
|---|--------|-----------|---------|
| 1 | **Respuesta real de la micro-encuesta** | Se despacha, pero la puntuación de cierre está sembrada (el empleado no la responde) | 🔴 Alto — es *el* cierre del ciclo |
| 2 | **LLM real (Gemini)** | Código listo, corre en *fallback* sin API key | 🔴 Alto — "IA en vivo" en la demo |
| 3 | **RAG vectorial (embeddings)** | Hoy keyword-match; columna `pgvector` lista pero vacía | 🟠 Medio |
| 4 | **Despliegue en la nube** | Todo local | 🟠 Medio — demo estable + acceso móvil del jurado |
| 5 | **Auth + roles** (empleado vs. gerencia) | Sesión simulada | 🟠 Medio — el jurado preguntará por seguridad |
| 6 | **Conectores de canal reales** | Solo el chat web ingresa; Gmail/redes/farmacia simulados | 🟡 Medio-bajo |
| 7 | **Deck del pitch (diapositivas)** | Existe `docs/pitch.md` (texto), no slides | 🔴 Alto — "Presentación" es 1 de 4 criterios |
| 8 | **Guion de demo ensayado + plan B sin internet** | No ensayado | 🔴 Alto — una demo que falla hunde todo |
| 9 | **Datos reales de COBECA** | Sintéticos | depende de los organizadores |
| 10 | **Hardening de seguridad** | Documentado, no implementado | 🟢 Bajo para MVP |

**Orden sugerido:** 7 y 8 (presentación) → 2 y 1 (IA real + cierre real) → 4 (deploy) → 3/5/6 si sobra tiempo.

## ❓ Preguntas para los organizadores

Al lado, *qué cambia en el sistema* según la respuesta.

**Reglas del evento y demo**
- ¿Duración del pitch/demo y es **en vivo o grabada**? → cuánto mostramos y si preparamos plan B.
- ¿Habrá **Wi-Fi estable**? ¿Se pueden usar **API keys** (Gemini) en la demo? → activar LLM real vs. fallback offline.
- ¿**Peso de cada criterio** de la rúbrica? → dónde invertir las últimas horas.
- ¿Qué se entrega (zip, repo, video) y lo evalúan **antes** o solo el pitch? → pulir código vs. narrativa.

**Datos e integraciones**
- ¿Hay **muestra anonimizada** de la estructura real de empleados/casos? → ajustar esquema y modelo.
- ¿Qué **sistemas reales** usa COBECA (RRHH, nómina, ticketing, correo)? ¿APIs? → conectores n8n reales.
- ¿Existe **base de conocimiento/manuales** digitalizados y en qué formato? → alimenta el RAG vectorial real.
- ¿Por qué **canales** consultan de verdad los empleados (WhatsApp, Gmail, intranet, presencial)? → prioriza el conector.

**Negocio e impacto**
- ¿Cuál es el **dolor #1** hoy: tiempo de RRHH, rotación o cumplimiento? → qué feature va al frente.
- ¿Qué **roles son críticos** y cuál es la rotación real? → calibrar modelo y watchlist.
- ¿Qué **regulación sanitaria** aplica y qué pasa si vence una credencial (multa, cierre)? → afinar la alerta con cifras.
- ¿Qué **acciones reales** puede tomar un gerente? → ajustar botones del Centro de Comando.
- ¿Qué **KPIs mira la directiva** hoy? → alinear el dashboard.

**Técnicas y restricciones**
- ¿**Stack/herramientas obligatorias o prohibidas** (n8n, Gemini, Colab…)? → cumplir y evitar "tutorial".
- ¿**Reglas de privacidad** de datos (no salir del país, anonimización)? → local vs. cloud.
- ¿Esperan **solución desplegada** o basta el prototipo local? → si piden URL en vivo, desplegamos.
- ¿Habrá **Q&A técnico**? → preparar defensa de la arquitectura híbrida.
