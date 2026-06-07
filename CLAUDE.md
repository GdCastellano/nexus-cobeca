# CLAUDE.md — Guía del proyecto Nexus COBECA

Contexto para agentes (Claude Code) y colaboradores. Lee esto antes de tocar el código.

## Qué es

Monorepo del MVP **Nexus** (hackatón, Reto 3): inteligencia organizacional de ciclo cerrado para COBECA / Farmacias SAAS. Cuatro subsistemas:

- `database/` — Supabase local (Postgres + pgvector): esquema, vistas, seed.
- `backend-analytics/` — FastAPI + scikit-learn: modelo de riesgo de fuga (churn) + notebook.
- `frontend/` — Next.js 16 (App Router): 5 pantallas + API routes.
- `n8n/` — contratos JSON + workflow + docker-compose.

Documentos clave: `docs/superpowers/specs/` (diseño), `docs/superpowers/plans/` (plan), `docs/pitch.md`.

## Cómo levantar (ver README para el detalle)

1. Docker Desktop **corriendo** (no pausado).
2. `cd database && npx supabase start -x storage-api,imgproxy,realtime,edge-runtime,logflare,vector,supavisor` → `npx supabase db reset`.
3. `cd backend-analytics && .venv\Scripts\uvicorn app.main:app --port 8008`.
4. `cd frontend && npm run dev`.

## Gotchas (no obvios — importan)

- **Puertos no estándar:** Supabase en **553xx** (api 55321, db 55322, studio 55323) y analytics en **8008**. Se cambiaron por conflicto con otros servicios locales. Están en `database/supabase/config.toml` y `frontend/.env.local`.
- **Supabase en Windows:** arrancar con los `-x` de arriba (el contenedor de storage queda unhealthy y analytics requiere Docker en tcp://localhost:2375).
- **Keys nuevas:** Supabase emite `sb_publishable_…` / `sb_secret_…` (sirven como anon/service en supabase-js).
- **shadcn:** instalado como devDependency local; usar `./node_modules/.bin/shadcn`, **no** `npx shadcn` (el cache de npx se corrompió durante el setup).
- **Next 16:** APIs con breaking changes; ver `frontend/AGENTS.md`. Las páginas con datos usan `export const dynamic = "force-dynamic"`.
- **Python 3.14** funciona (pandas 3.0 / numpy 2.4 / sklearn 1.9). venv en `backend-analytics/.venv`.

## Convenciones de código

- **Diseño "Editorial Pharma":** modo oscuro cálido (oklch en `frontend/app/globals.css`), fuentes **Fraunces** (display) + **Hanken Grotesk** (UI) + **JetBrains Mono** (cifras).
  - **NO usar lucide-react** en superficies de producto (es un "tell" de IA que se evitó adrede). Usa la marca propia `components/brand.tsx` (`NexusMark`), numerales/eyebrows tipográficos y glifos unicode (→ ← ★ ↳).
  - Tarjetas: usar `components/panel.tsx` (`Panel`, `Eyebrow`) para coherencia editorial.
- **Datos:** Server Components leen vía `frontend/lib/data.ts` (cliente Supabase directo, **sin auth** — sesión simulada en el MVP). Tipos en `frontend/lib/types.ts` (generados en `database.types.ts`).
- **Oráculo:** router híbrido en `frontend/lib/oraculo/` (`intent.ts` clasifica → `rag.ts` o SQL; `gemini.ts` con fallback en `fallback.ts`). El endpoint `app/api/oraculo/route.ts` persiste cada consulta como caso.
- **n8n:** endpoints `app/api/n8n/*` cumplen los contratos de `n8n/n8n-contracts.json`; si `N8N_WEBHOOK_BASE` está definido, reenvían a n8n real. El workflow `n8n/workflows/oraculo-ciclo-cerrado.json` (4 flujos: intake+escalamiento, switch de acciones, encuesta, sync) importa con `n8n import:workflow`.
- **Loop ML → BD:** `app/api/sync-riesgo` lee empleados, llama a analytics `/predict-batch` y persiste `score_fuga_predictivo`/`riesgo_fuga`. Lo dispara el Schedule de n8n (o manual). El dataset (`backend-analytics/app/data.py`) usa intercepto -0.6 para una tasa de fuga realista (~30%).

## Tests / verificación

```bash
cd backend-analytics && .venv\Scripts\python -m pytest   # 7 tests
cd frontend && npm test                                  # vitest (intent router)
cd frontend && npm run build                              # build de producción (si falla por .next/dev, rm -rf .next y reintenta)
```

## Alcance MVP (decisiones deliberadas)

- Sin autenticación real (sesión simulada). Endpoints `/api/n8n/*` y `/api/oraculo` no exigen auth — es tradeoff aceptado del MVP; producción añade Supabase Auth + HMAC en webhooks. No "arreglar" esto sin pedirlo: está documentado.
- RAG por keyword (no embeddings) — la columna `embedding` (pgvector) queda lista para conmutar el día del evento.
