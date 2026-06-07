# Nexus — El Cerebro Organizacional de COBECA
### Spec de diseño · Hackatón Reto 3 (Centralización del poder de los datos)
**Fecha:** 2026-06-07 · **Estado:** Aprobado para planificación

---

## 1. Contexto y problema

El grupo **COBECA** y su red de **Farmacias SAAS** tienen una fuerza laboral masiva y geográficamente dispersa: personal corporativo, operadores de Centros de Distribución (CEDI) y personal de atención en farmacias 24 h con turnos rotativos. La información de estos colaboradores está aislada en silos y hojas de cálculo. Esto genera:

- Gestión lenta de consultas internas y burocracia que quema tiempo de RRHH.
- Incapacidad de la directiva para detectar a tiempo la rotación de personal crítico (p. ej. farmacéuticos regentes).
- Riesgo de incumplimiento regulatorio sanitario (credenciales vencidas).

**Reto 3:** crear un sistema centralizado y de autoservicio donde cada persona consulte en lenguaje natural sobre la empresa 24/7, y donde la información aislada se transforme en un tablero de control para decisiones estratégicas.

## 2. Solución

**Nexus** es una plataforma de inteligencia organizacional de **ciclo cerrado** con dos frentes:

1. **Autoservicio 24/7 (Oráculo):** chat conversacional para el empleado, accesible desde móvil, que resuelve dudas de nómina, turnos, beneficios y normativa sanitaria.
2. **Inteligencia ejecutiva:** panel estratégico que convierte los datos aislados en métricas **predictivas** (riesgo de fuga de talento, cumplimiento regulatorio) y operativas (puntos de fricción, sentimiento por sede).

El diferenciador frente al tutorial básico es el **Enrutamiento Híbrido (Router Agent)**: la IA decide si una consulta se resuelve por **RAG** (políticas/manuales) o por **consulta SQL exacta** a la base estructurada (evitando alucinaciones en datos numéricos), y el **ciclo cerrado** completo: consulta → diagnóstico IA → acción → micro-encuesta de cierre → recomendación de mejora.

## 3. Decisiones de alcance (confirmadas con el usuario)

| Tema | Decisión |
|------|----------|
| Estrategia de infra | **Núcleo real + IA real con fallback.** Todo funcional hoy, sin depender de servicios externos en vivo. |
| Supabase | **Stack Supabase en Docker local** (Postgres + REST + Studio, API idéntica a cloud). Migración a cloud = `supabase link && db push`. |
| LLM / Oráculo | **Integración real** proveedor-agnóstica, **Gemini por defecto**, con **fallback determinista** cuando no hay API key (la demo funciona hoy sin credenciales). |
| n8n | **Docker local** + contratos JSON. Endpoints mock en Next.js cumplen el contrato exacto para funcionar end-to-end hoy. |
| Credenciales hoy | Ninguna disponible. Todo debe correr offline; el "enchufe" de credenciales queda documentado para el día del evento. |
| Identidad visual | **"Editorial Pharma"** — oscuro cálido, tipografía editorial, mucho aire. |

### Listo para enchufar el día del evento
- Key de Gemini → 1 variable de entorno (`GEMINI_API_KEY`).
- Supabase cloud → `supabase link` + `supabase db push`.
- n8n real → cambiar la URL del webhook en config del frontend.

## 4. Arquitectura (monorepo)

```
nexus-cobeca/
├── database/            # Migraciones SQL + seed + config Supabase local
├── backend-analytics/   # FastAPI + Pandas + scikit-learn + notebook .ipynb
├── frontend/            # Next.js (App Router) + Tailwind + shadcn/ui
├── n8n/                 # docker-compose n8n + contratos + workflow starter
├── docs/                # spec, pitch, contratos
├── docker-compose.yml   # orquesta n8n + analytics (+ Supabase via CLI)
└── README.md            # cómo levantar todo
```

**Flujo de datos:**
- Frontend (Server Components) → lee/escribe en **Supabase** (`supabase-js`).
- Frontend → pide predicciones al **servicio Python** (`/predict-risk`, `/predict-batch`).
- Frontend → dispara acciones a **n8n** (hoy: route handlers mock que cumplen el contrato).
- Chat Oráculo → **LLM real (Gemini)** con router híbrido; fallback determinista sin key.

Cada subsistema es testeable de forma independiente y se comunica por interfaces claras (REST/SQL/contratos JSON).

## 5. Identidad visual — "Editorial Pharma"

**Principio:** diferenciarse por elegancia editorial y tipografía con carácter, no por efectos neón. Modo oscuro estricto pero **cálido** y humano.

- **Paleta:**
  - Fondo carbón tibio `#12110F`; superficie `#1C1A16`; bordes hairline `#2A2722`.
  - Texto primario `#F5F2EC` (off-white, nunca blanco puro); secundario `#A8A29A`.
  - Acentos con propósito: **esmeralda `#10B981`** (salud/éxito), **ámbar `#D4A24E`** (alertas/credenciales por vencer), **cobalto `#00529B`** (dato corporativo, uso medido).
- **Tipografía:** display serif **Fraunces** (titulares) + **Inter** (UI/cuerpo) + **JetBrains Mono** (cifras/métricas).
- **Texturas y forma:** mucho aire, divisores hairline, grano sutil opcional, `rounded-2xl`, micro-animaciones discretas.
- Tooling de diseño: se aplicarán las skills `frontend-design` / `ui-ux-pro-max` / `impeccable` para refinar componentes y composición.

## 6. Modelo de datos (`/database`)

Base: el esquema del prompt maestro (enums `tipo_sede_enum`, `rol_empleado_enum`, `riesgo_fuga_enum`, `estado_caso_enum`; tablas `empleados`, `casos_oraculo`; índices `idx_empleados_sede`, `idx_casos_topico`).

**Mejoras para el ciclo cerrado:**
1. `documentos_politica` — base de conocimiento RAG: `id`, `titulo`, `seccion`, `contenido TEXT`, `categoria`, `embedding vector` (pgvector, nullable). Habilita `fuente_manual_citada` real.
2. `acciones_caso` — log de acciones disparadas a n8n: `id`, `caso_id` (FK), `tipo_accion`, `responsable`, `payload JSONB`, `resultado`, `created_at`. Alimenta la línea de tiempo del caso.
3. **Vistas SQL** para los 4 widgets del dashboard (tendencia de sentimiento por tipo de sede, top fricciones, cumplimiento regulatorio, heatmap por día/turno).

**Seed realista:**
- ~50 empleados con distribución variada de sedes/roles/turnos; varios con `fecha_vencimiento_permiso` < 30 días para activar alertas.
- ~40 casos del Oráculo con variedad de tópicos, sentimientos, causas raíz y estados (incluyendo casos cerrados con micro-encuesta).
- Manuales/políticas de COBECA en `documentos_politica` (cadena de frío, beneficios, turnos, etc.).

Extensiones: `pgvector` (RAG), `pgcrypto`/`gen_random_uuid` (UUIDs).

## 7. Motor analítico (`/backend-analytics`)

**Servicio FastAPI** (módulos: `main.py`/`engine.py`, `model.py`, `schemas.py`, `data.py`):
- Dataset sintético con Pandas/NumPy (seed fijo, determinista).
- **RandomForestClassifier** entrenado al arranque (entrenamiento simulado).
- **Feature engineering:** `antiguedad_meses`, `satisfaccion_laboral`, salario relativo al rol (z-score intra-rol), flag de turno rotativo, sede (Farmacia SAAS mayor churn), `dias_vacaciones_disponibles`, flag de credenciales.

**Endpoints:**
- `POST /predict-risk` → `score_fuga_predictivo` (0–100), `riesgo_fuga` (Bajo/Medio/Alto), `alerta_permiso_sanitario` (bool, vencimiento < 30 días) + **top factores explicables** (contribución de features).
- `POST /predict-batch` → puntúa todos los empleados (alimenta dashboard).
- `GET /model-info` → accuracy + importancia de features (evidencia de calidad técnica).
- `GET /health`.
- CORS habilitado para el frontend.

**Entregable de datos:** `notebook/analisis_churn.ipynb` con EDA + entrenamiento + evaluación (matriz de confusión, métricas) + visualizaciones (matplotlib/seaborn). Es el `.ipynb` que pide la rúbrica → "Manejo de datos".

> Nota técnica: el entorno tiene Python 3.14. Si faltan wheels de pandas/scikit-learn, se fija un venv con Python compatible. Se resuelve en implementación.

## 8. Frontend (`/frontend`) — 5 pantallas

Next.js (App Router, versión estable actual), Tailwind, shadcn/ui, Recharts.

1. **`/`** — Landing editorial + acceso.
2. **`/oraculo`** *(añadida)* — Chat del empleado. IA real + enrutamiento híbrido: consulta normativa → RAG sobre `documentos_politica`; consulta de dato ("¿cuántos días de vacaciones tengo?") → SQL exacto (anti-alucinación). Demuestra IA en vivo.
3. **`/comando`** — Centro de Comando Operativo: flujo por pasos.
   - Paso 0 (Cola): lista compacta con indicadores de origen (Gmail, Chat Web, Farmacia Física) y botón "Analizar y Actuar".
   - Paso 1 (Análisis): mensaje íntegro del empleado + bloque del Oráculo (tópico, tags de causa raíz, aviso ámbar "Alerta de tendencia masiva en sedes").
   - Paso 2 (Acción): respuesta pre-redactada + botones que disparan a n8n (Crear Ticket, Notificar Supervisor, Aprobar y Archivar).
4. **`/historial`** — DataTable shadcn (ID, Colaborador, Sede, Canal, Tiempo de resolución, Estado con badges) + **Case Journey** lateral con 5 hitos: Origen → Diagnóstico IA → Acción y responsable → Micro-encuesta de cierre (1–5★) → Recomendación algorítmica.
5. **`/dashboard`** — 4 widgets Recharts con transiciones:
   - Línea: tendencia de satisfacción/sentimiento CEDI vs. Farmacias SAAS (30 días).
   - Barras horizontales: Top 5 puntos de fricción.
   - Dona: cumplimiento regulatorio de farmacéuticos regentes.
   - Heatmap simulado: densidad de consultas críticas por día y turno.

**Capa de datos:** Server Components leen de Supabase; route handlers de Next.js (a) cumplen los contratos n8n (mock), (b) hacen proxy al servicio de analítica, (c) sirven el endpoint del Oráculo (Gemini real o fallback).

## 9. Orquestación n8n (`/n8n`)

- `docker-compose` con n8n local.
- `n8n-contracts.json` documentando payloads JSON exactos:
  - **Inbound:** recepción de consulta del Oráculo (canal, empleado, pregunta) → respuesta (tópico, sentimiento, causas, `respuesta_ia`, fuente).
  - **Acciones:** Crear Ticket interno, Notificar Supervisor de Sucursal, Aprobar y Archivar.
  - **Cierre:** trigger que despacha la micro-encuesta de satisfacción por correo.
- Workflow starter JSON + endpoints mock en Next.js que implementan el contrato (funciona hoy; el día D se apunta a n8n real).

## 10. Entregables del hackatón

- Código del monorepo (`.zip`).
- `notebook/analisis_churn.ipynb` (análisis de datos riguroso).
- `n8n-contracts.json` + workflow JSON.
- `docs/pitch.md` — Problema / Solución / Funcionamiento / Impacto (storytelling según rúbrica).

## 11. Criterios de evaluación → cómo los atacamos

| Criterio | Cómo lo cubrimos |
|----------|------------------|
| Impacto y relevancia | Resuelve el silo de datos con ciclo cerrado; UI móvil para empleado de farmacia/almacén. |
| Innovación y creatividad | Router Agent híbrido (RAG vs SQL anti-alucinación); identidad visual editorial única. |
| Ejecución técnica | Pandas/NumPy/scikit-learn reales + RandomForest; notebook riguroso; arquitectura modular. |
| Presentación y demo | Oráculo con IA en vivo; dashboard predictivo; pitch estructurado; demo estable sin dependencias externas. |

## 12. Fuera de alcance (YAGNI para el MVP de hoy)

- Autenticación/roles reales (se simula la sesión del empleado/admin).
- Embeddings vectoriales en producción (la columna `vector` queda lista; el RAG de hoy usa recuperación por palabra clave + estructura, conmutable a embeddings).
- App móvil nativa (la web es responsive/mobile-first).
- Integraciones reales de correo/ticketing (las cubre el contrato n8n, mock hoy).
