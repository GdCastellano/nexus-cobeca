# 🧠 Nexus · COBECA — El Cerebro Organizacional

> Plataforma de inteligencia organizacional de **ciclo cerrado** para el grupo **COBECA** y su red de **Farmacias SAAS**. Resuelve el **Reto 3** del hackatón: centralizar el poder de los datos.

Nexus tiene dos frentes:

- **Oráculo 24/7** — chat conversacional para el empleado (móvil-first) con **enrutamiento híbrido**: las consultas de *normativa* se resuelven por **RAG** sobre los manuales de COBECA; las consultas de *dato personal* ("¿cuántos días de vacaciones tengo?") se extraen por **SQL exacto** (anti-alucinación).
- **Inteligencia ejecutiva** — panel estratégico con métricas **predictivas** (riesgo de fuga de talento vía RandomForest) y de **cumplimiento sanitario**, más el ciclo cerrado consulta → diagnóstico → acción → micro-encuesta → recomendación.

## Arquitectura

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

## Puertos

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Supabase API | http://127.0.0.1:54321 |
| Supabase Studio | http://127.0.0.1:54323 |
| Analytics (FastAPI) | http://127.0.0.1:8000 |
| n8n | http://localhost:5678 |

## Cómo levantar (local)

Requisitos: Docker, Node 20+, Python 3.12+.

```bash
# 1. Base de datos (descarga imágenes la primera vez)
cd database && npx supabase start
#    -> copia anon key + service_role key al frontend/.env.local

# 2. Motor analítico
cd ../backend-analytics
python -m venv .venv && .venv\Scripts\pip install -r requirements.txt
.venv\Scripts\uvicorn app.main:app --port 8000

# 3. Frontend
cd ../frontend && npm install && npm run dev   # http://localhost:3000

# 4. (opcional) n8n
docker compose up n8n
```

## Enchufe el día del evento

Todo corre en local sin credenciales. Para pasar a producción:

1. **Gemini real:** poner `GEMINI_API_KEY` en `frontend/.env.local` (el Oráculo deja el fallback y usa el LLM).
2. **Supabase cloud:** `cd database && npx supabase link --project-ref <ref> && npx supabase db push`.
3. **n8n real:** definir `N8N_WEBHOOK_BASE`; los route handlers reenvían a n8n en vez de mockear.

## Entregables

- Código del monorepo (`.zip`).
- `backend-analytics/notebook/analisis_churn.ipynb` — análisis de datos riguroso.
- `n8n/n8n-contracts.json` + workflow.
- `docs/pitch.md` — Problema / Solución / Funcionamiento / Impacto.
