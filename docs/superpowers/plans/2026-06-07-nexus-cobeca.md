# Nexus COBECA — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir el MVP funcional de "Nexus", plataforma de inteligencia organizacional de ciclo cerrado para COBECA / Farmacias SAAS (Reto 3), corriendo 100% en local hoy y listo para enchufar credenciales el día del evento.

**Architecture:** Monorepo con 4 subsistemas: Supabase local (Postgres) como fuente de verdad; servicio Python FastAPI con modelo de churn (scikit-learn); frontend Next.js 16 (App Router, estilo "Editorial Pharma") que lee de Supabase, pide predicciones al servicio Python, y dispara acciones vía route handlers que cumplen los contratos de n8n; Oráculo conversacional con router híbrido RAG/SQL (LLM real Gemini + fallback determinista).

**Tech Stack:** Next.js 16 + React 19 + TypeScript + Tailwind v4 + shadcn/ui (new-york) + Recharts · FastAPI + Pandas + NumPy + scikit-learn + pytest · Supabase CLI (Postgres 15 + pgvector) · n8n (Docker) · Vitest + Playwright (frontend tests).

**Convención de notas para UI:** Las tareas de UI dan el contrato del componente (props, datos, comportamiento, tokens de diseño). Durante la ejecución, usar la skill `frontend-design` (y `ui-ux-pro-max` / `impeccable` para refinar) para producir el estilado final "Editorial Pharma". No es un placeholder: el sistema de diseño (Fase 3) fija paleta, tipografía y espaciado exactos.

**Prerequisitos del entorno (ya verificados):** Docker 29, Node 24, Python 3.14, Git. Si faltan wheels de pandas/scikit-learn para Python 3.14, crear venv con Python 3.12 (ver Tarea 2.1).

---

## Estructura de archivos (decomposición)

```
nexus-cobeca/                      (raíz del repo)
├── docker-compose.yml             # n8n + analytics (Supabase usa su propio CLI)
├── .env.example                   # plantilla de variables (claves el día D)
├── README.md                      # cómo levantar todo
│
├── database/
│   └── supabase/
│       ├── config.toml            # generado por supabase init
│       ├── migrations/
│       │   ├── 0001_extensions.sql
│       │   ├── 0002_enums.sql
│       │   ├── 0003_tablas.sql
│       │   ├── 0004_indices.sql
│       │   └── 0005_vistas.sql
│       └── seed.sql               # datos sembrados realistas
│
├── backend-analytics/
│   ├── requirements.txt
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                # FastAPI app + rutas
│   │   ├── data.py                # generación dataset sintético
│   │   ├── features.py            # feature engineering
│   │   ├── model.py               # entrenamiento + predicción
│   │   └── schemas.py             # pydantic I/O
│   ├── tests/
│   │   ├── test_features.py
│   │   ├── test_model.py
│   │   └── test_api.py
│   └── notebook/
│       └── analisis_churn.ipynb
│
├── frontend/
│   ├── app/
│   │   ├── layout.tsx · globals.css · page.tsx
│   │   ├── oraculo/page.tsx
│   │   ├── comando/page.tsx
│   │   ├── historial/page.tsx
│   │   ├── dashboard/page.tsx
│   │   └── api/
│   │       ├── oraculo/route.ts
│   │       ├── predict/route.ts
│   │       └── n8n/{consulta,accion,encuesta}/route.ts
│   ├── components/{shell,oraculo,comando,historial,dashboard,ui}/
│   ├── lib/
│   │   ├── supabase/{client.ts,server.ts}
│   │   ├── oraculo/{router.ts,rag.ts,intent.ts,gemini.ts,fallback.ts}
│   │   ├── analytics.ts
│   │   ├── types.ts
│   │   └── mock-data.ts           # respaldo si Supabase no está arriba
│   └── (config: package.json, tsconfig.json, next.config.ts, components.json, vitest.config.ts)
│
├── n8n/
│   ├── n8n-contracts.json
│   └── workflows/oraculo-ciclo-cerrado.json
│
└── docs/
    ├── superpowers/{specs,plans}/...
    └── pitch.md
```

---

## FASE 0 — Scaffold del monorepo

### Tarea 0.1: Estructura base y README

**Files:**
- Create: `README.md`, `.env.example`
- Create dirs: `database/`, `backend-analytics/`, `frontend/`, `n8n/`, `docs/`

- [ ] **Step 1: Crear directorios**

```bash
cd "c:/Users/gabod/Proyectos/Hackaton-2"
mkdir -p database backend-analytics n8n docs/pitch
```

- [ ] **Step 2: Crear `.env.example`**

```env
# === Supabase (local por defecto; el día D apuntar a cloud) ===
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=  # lo imprime `supabase start`
SUPABASE_SERVICE_ROLE_KEY=      # lo imprime `supabase start`

# === Servicio de analítica Python ===
ANALYTICS_URL=http://127.0.0.1:8000

# === LLM Oráculo (vacío = fallback determinista) ===
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.0-flash

# === n8n (vacío = endpoints mock internos) ===
N8N_WEBHOOK_BASE=
```

- [ ] **Step 3: Crear `README.md`** con secciones: descripción, arquitectura (diagrama ASCII del flujo), prerequisitos, "Cómo levantar" (orden: `supabase start` → analytics → frontend → n8n opcional), y "Enchufe día del evento" (Gemini key, supabase link, n8n url). Incluir tabla de puertos: Supabase Studio 54323, API 54321, analytics 8000, frontend 3000, n8n 5678.

- [ ] **Step 4: Commit**

```bash
git add README.md .env.example
git commit -m "chore: scaffold monorepo + env template"
```

---

## FASE 1 — Base de datos (Supabase local)

### Tarea 1.1: Inicializar Supabase y levantar el stack

**Files:**
- Create: `database/supabase/config.toml` (generado)

- [ ] **Step 1: Init**

```bash
cd "c:/Users/gabod/Proyectos/Hackaton-2/database"
npx supabase init
```
Esperado: crea `supabase/config.toml` y `supabase/`. Responder "no" a generar VS Code settings si pregunta.

- [ ] **Step 2: Habilitar Studio/puertos por defecto y arrancar**

```bash
npx supabase start
```
Esperado: descarga imágenes Docker y al final imprime `API URL`, `anon key`, `service_role key`. **Copiar `anon key` y `service_role key` a un `.env.local` del frontend más tarde.**

- [ ] **Step 3: Verificar**

```bash
npx supabase status
```
Esperado: lista de servicios `RUNNING` (db, api, studio, auth...).

- [ ] **Step 4: Commit**

```bash
cd "c:/Users/gabod/Proyectos/Hackaton-2"
git add database/supabase/config.toml
git commit -m "feat(db): init supabase local stack"
```

### Tarea 1.2: Migración de extensiones

**Files:**
- Create: `database/supabase/migrations/0001_extensions.sql`

- [ ] **Step 1: Escribir migración**

```sql
-- 0001_extensions.sql
create extension if not exists pgcrypto;      -- gen_random_uuid()
create extension if not exists vector;        -- pgvector para RAG (real-ready)
```

- [ ] **Step 2: Aplicar y verificar**

```bash
cd database && npx supabase db reset
```
Esperado: corre todas las migraciones sin error. (En este punto solo extensiones.)

- [ ] **Step 3: Commit**

```bash
git add database/supabase/migrations/0001_extensions.sql
git commit -m "feat(db): extensiones pgcrypto + pgvector"
```

### Tarea 1.3: Enums

**Files:**
- Create: `database/supabase/migrations/0002_enums.sql`

- [ ] **Step 1: Escribir**

```sql
-- 0002_enums.sql
create type tipo_sede_enum  as enum ('Corporativo', 'Centro de Distribución', 'Farmacia SAAS');
create type rol_empleado_enum as enum ('Administrativo', 'Operador de Almacén', 'Farmacéutico Regente', 'Cajero');
create type riesgo_fuga_enum as enum ('Bajo', 'Medio', 'Alto');
create type estado_caso_enum as enum ('Nuevo', 'En Análisis', 'En Seguimiento', 'Resuelto', 'Verificado');
```

- [ ] **Step 2: Aplicar** `npx supabase db reset` — Esperado: sin error.
- [ ] **Step 3: Commit** `git commit -m "feat(db): enums de dominio"`

### Tarea 1.4: Tablas

**Files:**
- Create: `database/supabase/migrations/0003_tablas.sql`

- [ ] **Step 1: Escribir** (esquema del spec + `documentos_politica` + `acciones_caso`)

```sql
-- 0003_tablas.sql
create table empleados (
    id serial primary key,
    nombre varchar(100) not null,
    correo varchar(100) unique not null,
    sede tipo_sede_enum not null,
    sucursal varchar(80) not null default 'Sede Principal',
    rol rol_empleado_enum not null,
    turno varchar(20) default 'Diurno',          -- Diurno, Nocturno, Rotativo
    antiguedad_meses int not null,
    salario numeric(10,2) not null,
    satisfaccion_laboral int check (satisfaccion_laboral between 1 and 10),
    credenciales_sanitarias_al_dia boolean default true,
    fecha_vencimiento_permiso date,
    dias_vacaciones_disponibles int default 15,
    riesgo_fuga riesgo_fuga_enum default 'Bajo',
    score_fuga_predictivo numeric(5,2) default 0.00,
    created_at timestamptz default current_timestamp
);

create table documentos_politica (
    id serial primary key,
    titulo varchar(120) not null,
    seccion varchar(120) not null,
    categoria varchar(50) not null,              -- Beneficios, Sanitario, Turnos, TI, Nómina
    contenido text not null,
    embedding vector(768),                        -- nullable; RAG por embeddings día D
    created_at timestamptz default current_timestamp
);

create table casos_oraculo (
    id uuid primary key default gen_random_uuid(),
    empleado_id int references empleados(id) on delete cascade,
    canal_origen varchar(30) not null,           -- Web Chat, Gmail, Redes Sociales, Farmacia Física
    pregunta_completa text not null,
    analisis_sentimiento varchar(20) not null,   -- Positivo, Neutro, Negativo
    topico_principal varchar(50) not null,       -- Nómina, Siniestros/Salud, Turnos, TI, Infraestructura
    causas_raiz text[] not null,                 -- {'papeleo','lentitud'}
    respuesta_ia text not null,
    fuente_manual_citada varchar(120),
    estado estado_caso_enum default 'Nuevo',
    tiempo_respuesta_segundos int default 0,
    satisfaccion_cierre int check (satisfaccion_cierre between 1 and 5),
    comentario_cierre text,
    recomendacion_mejora text,                    -- hito 5 del case journey
    created_at timestamptz default current_timestamp
);

create table acciones_caso (
    id uuid primary key default gen_random_uuid(),
    caso_id uuid references casos_oraculo(id) on delete cascade,
    tipo_accion varchar(40) not null,            -- Crear Ticket, Notificar Supervisor, Aprobar y Archivar, Enviar Encuesta
    responsable varchar(100) not null,
    payload jsonb,
    resultado varchar(30) default 'Despachado',  -- Despachado, Confirmado, Error
    created_at timestamptz default current_timestamp
);
```

- [ ] **Step 2: Aplicar** `npx supabase db reset` — Esperado: sin error, 4 tablas creadas.
- [ ] **Step 3: Verificar en Studio** (http://127.0.0.1:54323) que aparecen las 4 tablas.
- [ ] **Step 4: Commit** `git commit -m "feat(db): tablas empleados, casos, politicas, acciones"`

### Tarea 1.5: Índices

**Files:**
- Create: `database/supabase/migrations/0004_indices.sql`

- [ ] **Step 1: Escribir**

```sql
-- 0004_indices.sql
create index idx_empleados_sede on empleados(sede);
create index idx_empleados_riesgo on empleados(riesgo_fuga);
create index idx_casos_topico on casos_oraculo(topico_principal);
create index idx_casos_estado on casos_oraculo(estado);
create index idx_casos_empleado on casos_oraculo(empleado_id);
create index idx_acciones_caso on acciones_caso(caso_id);
```

- [ ] **Step 2: Aplicar** `npx supabase db reset` — Esperado: sin error.
- [ ] **Step 3: Commit** `git commit -m "feat(db): índices de búsqueda"`

### Tarea 1.6: Vistas para el dashboard

**Files:**
- Create: `database/supabase/migrations/0005_vistas.sql`

- [ ] **Step 1: Escribir** (4 vistas que alimentan los widgets)

```sql
-- 0005_vistas.sql

-- Widget 1: tendencia de sentimiento por tipo de sede (últimos 30 días, por día)
create view v_tendencia_sentimiento as
select
  date_trunc('day', c.created_at)::date as dia,
  e.sede,
  round(avg(case c.analisis_sentimiento
        when 'Positivo' then 100 when 'Neutro' then 60 else 20 end), 1) as indice_sentimiento,
  count(*) as casos
from casos_oraculo c join empleados e on e.id = c.empleado_id
where c.created_at >= current_date - interval '30 days'
group by 1, 2 order by 1;

-- Widget 2: top puntos de fricción (causas raíz desplegadas)
create view v_top_fricciones as
select causa as friccion, count(*) as total
from casos_oraculo, unnest(causas_raiz) as causa
group by causa order by total desc limit 8;

-- Widget 3: cumplimiento regulatorio de farmacéuticos regentes
create view v_cumplimiento_regentes as
select
  count(*) filter (where credenciales_sanitarias_al_dia) as al_dia,
  count(*) filter (where not credenciales_sanitarias_al_dia) as vencidas,
  count(*) filter (where fecha_vencimiento_permiso is not null
        and fecha_vencimiento_permiso <= current_date + interval '30 days'
        and fecha_vencimiento_permiso >= current_date) as por_vencer,
  count(*) as total
from empleados where rol = 'Farmacéutico Regente';

-- Widget 4: heatmap consultas por día de semana y turno
create view v_heatmap_consultas as
select
  extract(dow from c.created_at)::int as dia_semana,   -- 0=Dom ... 6=Sáb
  e.turno,
  count(*) as consultas
from casos_oraculo c join empleados e on e.id = c.empleado_id
group by 1, 2;

-- KPIs de cabecera (tarjetas superiores)
create view v_kpis as
select
  (select count(*) from empleados) as total_empleados,
  (select count(*) from empleados where riesgo_fuga = 'Alto') as riesgo_alto,
  (select count(*) from casos_oraculo where estado in ('Nuevo','En Análisis')) as casos_abiertos,
  (select round(avg(satisfaccion_cierre),2) from casos_oraculo where satisfaccion_cierre is not null) as csat_promedio;
```

- [ ] **Step 2: Aplicar** `npx supabase db reset` — Esperado: sin error.
- [ ] **Step 3: Commit** `git commit -m "feat(db): vistas para dashboard ejecutivo"`

### Tarea 1.7: Seed de datos realistas

**Files:**
- Create: `database/supabase/seed.sql`

- [ ] **Step 1: Escribir seed** con datos coherentes y narrativos. Requisitos mínimos:
  - **~50 empleados** repartidos: Corporativo (Caracas), 2-3 CEDI, ~6 Farmacias SAAS con nombres reales (ej. "Farmacia SAAS Sabana Grande", "...Chacao", "...Maracaibo Norte"). Roles distribuidos; varios "Farmacéutico Regente". Turnos Diurno/Nocturno/Rotativo. Salarios coherentes por rol. Satisfacción 1-10 variada. **Al menos 5 empleados** con `fecha_vencimiento_permiso` entre hoy y +30 días y/o `credenciales_sanitarias_al_dia=false`. `riesgo_fuga`/`score_fuga_predictivo` se dejan en default (los recalcula el servicio Python; el seed pone valores plausibles para que el dashboard tenga datos sin depender del servicio).
  - **~10 documentos_politica** con `contenido` real-ish (2-4 frases) por categoría: Beneficios (vacaciones, bonos), Sanitario (cadena de frío, manejo de medicamentos controlados, vencimiento de credenciales), Turnos (rotación, nocturnidad), Nómina (fechas de pago), TI (acceso a sistemas). `embedding` queda NULL.
  - **~40 casos_oraculo** con variedad: tópicos (Nómina, Siniestros/Salud, Turnos, TI, Infraestructura), sentimientos mezclados (sesgo a Neutro/Negativo en Farmacias SAAS para que el insight sea visible), `causas_raiz` con tags repetidos para que `v_top_fricciones` tenga señal (ej. 'papeleo','lentitud','turnos','cadena de frío','dotación','permisos'). `created_at` distribuidos en los últimos 30 días (usar `current_timestamp - (random()*30)::int * interval '1 day'` o fechas explícitas). ~15 casos en estado 'Resuelto'/'Verificado' con `satisfaccion_cierre`, `comentario_cierre` y `recomendacion_mejora` poblados (para el case journey e historial). ~8 casos 'Nuevo'/'En Análisis' (para la cola de /comando).
  - **~10 acciones_caso** asociadas a casos resueltos (tipos variados, responsables como "Gerente RRHH", "Supervisor Sucursal X").

  > Nota: para generar volumen coherente sin escribir 100 INSERTs a mano, está permitido usar un bloque `do $$ ... $$` con loops e arrays de nombres, o `insert ... select` con `generate_series` + arreglos de muestra. Mantener determinismo razonable (los valores no necesitan semilla fija aquí).

- [ ] **Step 2: Cargar seed** `cd database && npx supabase db reset` (db reset corre migraciones + seed). Esperado: sin error.
- [ ] **Step 3: Verificar conteos**

```bash
npx supabase db reset
# luego en Studio SQL editor o psql:
# select count(*) from empleados;  -> ~50
# select count(*) from casos_oraculo; -> ~40
# select * from v_top_fricciones;  -> filas con totales
```
Esperado: las vistas devuelven filas no vacías.

- [ ] **Step 4: Commit** `git commit -m "feat(db): seed realista de empleados, casos, políticas y acciones"`

### Tarea 1.8: Generar tipos TypeScript desde el esquema

**Files:**
- Create: `frontend/lib/database.types.ts` (más tarde, tras crear frontend) — **diferir a Fase 3**, pero el comando se documenta aquí:

```bash
cd database && npx supabase gen types typescript --local > ../frontend/lib/database.types.ts
```
> Ejecutar esto al inicio de la Fase 3 (necesita que `frontend/` exista).

---

## FASE 2 — Motor analítico (Python / FastAPI)

### Tarea 2.1: Setup del proyecto Python

**Files:**
- Create: `backend-analytics/requirements.txt`, `backend-analytics/app/__init__.py`

- [ ] **Step 1: requirements.txt**

```
fastapi==0.115.6
uvicorn[standard]==0.34.0
pandas==2.2.3
numpy==2.2.1
scikit-learn==1.6.1
pydantic==2.10.4
pytest==8.3.4
httpx==0.28.1
```

- [ ] **Step 2: Crear venv e instalar** (Windows PowerShell)

```powershell
cd backend-analytics
python -m venv .venv
.\.venv\Scripts\python -m pip install -U pip
.\.venv\Scripts\pip install -r requirements.txt
```
Esperado: instalación OK. **Si falla por wheels en Python 3.14:** crear el venv con Python 3.12 (`py -3.12 -m venv .venv`). Si 3.12 no está, instalarlo o relajar pins a las últimas versiones compatibles (`pip install fastapi uvicorn pandas numpy scikit-learn pydantic pytest httpx` sin pin) y regenerar requirements con `pip freeze`.

- [ ] **Step 3:** `New-Item -ItemType File app/__init__.py` y commit `git commit -m "chore(analytics): setup proyecto python"`

### Tarea 2.2: Schemas pydantic (TDD)

**Files:**
- Create: `backend-analytics/app/schemas.py`
- Test: `backend-analytics/tests/test_features.py` (incluirá validación de schema)

- [ ] **Step 1: Escribir `schemas.py`**

```python
# app/schemas.py
from datetime import date
from typing import Optional
from pydantic import BaseModel, Field

class EmpleadoInput(BaseModel):
    antiguedad_meses: int = Field(ge=0)
    satisfaccion_laboral: int = Field(ge=1, le=10)
    salario: float = Field(gt=0)
    rol: str
    sede: str
    turno: str = "Diurno"
    dias_vacaciones_disponibles: int = 15
    credenciales_sanitarias_al_dia: bool = True
    fecha_vencimiento_permiso: Optional[date] = None

class Factor(BaseModel):
    nombre: str
    impacto: float  # contribución relativa 0-1

class RiskOutput(BaseModel):
    score_fuga_predictivo: float       # 0-100
    riesgo_fuga: str                   # Bajo | Medio | Alto
    alerta_permiso_sanitario: bool
    factores: list[Factor]

class ModelInfo(BaseModel):
    accuracy: float
    n_samples: int
    feature_importances: dict[str, float]
```

- [ ] **Step 2: Commit** `git commit -m "feat(analytics): schemas de I/O"`

### Tarea 2.3: Feature engineering (TDD)

**Files:**
- Create: `backend-analytics/app/features.py`
- Test: `backend-analytics/tests/test_features.py`

- [ ] **Step 1: Escribir el test que falla**

```python
# tests/test_features.py
from app.features import build_features, FEATURE_NAMES

def test_feature_vector_shape_and_keys():
    row = dict(antiguedad_meses=6, satisfaccion_laboral=3, salario=400.0,
               rol="Cajero", sede="Farmacia SAAS", turno="Rotativo",
               dias_vacaciones_disponibles=2, credenciales_sanitarias_al_dia=True)
    feats = build_features(row)
    assert set(feats.keys()) == set(FEATURE_NAMES)
    assert feats["turno_rotativo"] == 1
    assert feats["es_farmacia_saas"] == 1

def test_salario_relativo_centrado():
    # salario en la media del rol => ~0
    row = dict(antiguedad_meses=24, satisfaccion_laboral=7, salario=500.0,
               rol="Cajero", sede="Corporativo", turno="Diurno",
               dias_vacaciones_disponibles=15, credenciales_sanitarias_al_dia=True)
    feats = build_features(row)
    assert -2.0 <= feats["salario_relativo_rol"] <= 2.0
```

- [ ] **Step 2: Correr y ver fallar** `cd backend-analytics && .\.venv\Scripts\pytest tests/test_features.py -v` → FAIL (módulo no existe).

- [ ] **Step 3: Implementar `features.py`**

```python
# app/features.py
# Promedios salariales de referencia por rol (Bs. mensuales simulados).
SALARIO_MEDIO_ROL = {
    "Administrativo": 700.0, "Operador de Almacén": 450.0,
    "Farmacéutico Regente": 900.0, "Cajero": 500.0,
}
SALARIO_STD_ROL = {
    "Administrativo": 150.0, "Operador de Almacén": 90.0,
    "Farmacéutico Regente": 180.0, "Cajero": 100.0,
}

FEATURE_NAMES = [
    "antiguedad_meses", "satisfaccion_laboral", "salario_relativo_rol",
    "turno_rotativo", "turno_nocturno", "es_farmacia_saas",
    "vacaciones_bajas", "credenciales_vencidas",
]

def build_features(row: dict) -> dict:
    rol = row["rol"]
    media = SALARIO_MEDIO_ROL.get(rol, 500.0)
    std = SALARIO_STD_ROL.get(rol, 100.0)
    turno = row.get("turno", "Diurno")
    return {
        "antiguedad_meses": float(row["antiguedad_meses"]),
        "satisfaccion_laboral": float(row["satisfaccion_laboral"]),
        "salario_relativo_rol": (float(row["salario"]) - media) / std,
        "turno_rotativo": 1 if turno == "Rotativo" else 0,
        "turno_nocturno": 1 if turno == "Nocturno" else 0,
        "es_farmacia_saas": 1 if row["sede"] == "Farmacia SAAS" else 0,
        "vacaciones_bajas": 1 if row.get("dias_vacaciones_disponibles", 15) <= 5 else 0,
        "credenciales_vencidas": 0 if row.get("credenciales_sanitarias_al_dia", True) else 1,
    }
```

- [ ] **Step 4: Correr y ver pasar** `.\.venv\Scripts\pytest tests/test_features.py -v` → PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(analytics): feature engineering churn"`

### Tarea 2.4: Dataset sintético + modelo (TDD)

**Files:**
- Create: `backend-analytics/app/data.py`, `backend-analytics/app/model.py`
- Test: `backend-analytics/tests/test_model.py`

- [ ] **Step 1: Escribir test que falla**

```python
# tests/test_model.py
from app.model import ChurnModel

def test_model_trains_and_scores():
    m = ChurnModel().train()
    assert m.info().accuracy >= 0.7
    bajo = m.predict(dict(antiguedad_meses=60, satisfaccion_laboral=9, salario=950.0,
        rol="Farmacéutico Regente", sede="Corporativo", turno="Diurno",
        dias_vacaciones_disponibles=15, credenciales_sanitarias_al_dia=True))
    alto = m.predict(dict(antiguedad_meses=4, satisfaccion_laboral=2, salario=380.0,
        rol="Cajero", sede="Farmacia SAAS", turno="Rotativo",
        dias_vacaciones_disponibles=1, credenciales_sanitarias_al_dia=True))
    assert alto.score_fuga_predictivo > bajo.score_fuga_predictivo
    assert alto.riesgo_fuga in ("Medio", "Alto")
    assert len(alto.factores) >= 3

def test_alerta_permiso_sanitario():
    from datetime import date, timedelta
    m = ChurnModel().train()
    out = m.predict(dict(antiguedad_meses=12, satisfaccion_laboral=6, salario=900.0,
        rol="Farmacéutico Regente", sede="Farmacia SAAS", turno="Diurno",
        dias_vacaciones_disponibles=10, credenciales_sanitarias_al_dia=True,
        fecha_vencimiento_permiso=(date.today()+timedelta(days=15)).isoformat()))
    assert out.alerta_permiso_sanitario is True
```

- [ ] **Step 2: Correr y ver fallar** `.\.venv\Scripts\pytest tests/test_model.py -v` → FAIL.

- [ ] **Step 3: Implementar `data.py`** (genera dataset etiquetado con relación causal a las features, semilla fija)

```python
# app/data.py
import numpy as np
import pandas as pd
from .features import build_features, FEATURE_NAMES

ROLES = ["Administrativo", "Operador de Almacén", "Farmacéutico Regente", "Cajero"]
SEDES = ["Corporativo", "Centro de Distribución", "Farmacia SAAS"]
TURNOS = ["Diurno", "Nocturno", "Rotativo"]

def make_dataset(n: int = 1200, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    for _ in range(n):
        rol = rng.choice(ROLES)
        sede = rng.choice(SEDES, p=[0.2, 0.25, 0.55])
        turno = rng.choice(TURNOS, p=[0.5, 0.2, 0.3])
        base = {"Administrativo":700,"Operador de Almacén":450,
                "Farmacéutico Regente":900,"Cajero":500}[rol]
        rows.append(dict(
            antiguedad_meses=int(rng.integers(1, 120)),
            satisfaccion_laboral=int(rng.integers(1, 11)),
            salario=float(max(200, rng.normal(base, base*0.18))),
            rol=rol, sede=sede, turno=turno,
            dias_vacaciones_disponibles=int(rng.integers(0, 20)),
            credenciales_sanitarias_al_dia=bool(rng.random() > 0.12),
        ))
    df = pd.DataFrame(rows)
    feats = pd.DataFrame([build_features(r) for r in rows])[FEATURE_NAMES]
    # Riesgo latente: baja satisfacción, poca antigüedad, rotativo/nocturno,
    # salario bajo relativo, farmacia SAAS, pocas vacaciones, credenciales vencidas.
    logit = (
        -0.45 * (feats.satisfaccion_laboral - 5)
        - 0.015 * feats.antiguedad_meses
        + 0.9 * feats.turno_rotativo + 0.5 * feats.turno_nocturno
        - 0.7 * feats.salario_relativo_rol
        + 0.6 * feats.es_farmacia_saas
        + 0.8 * feats.vacaciones_bajas
        + 0.6 * feats.credenciales_vencidas
        + 1.5
    )
    prob = 1 / (1 + np.exp(-logit))
    df["fuga"] = (rng.random(n) < prob).astype(int)
    return pd.concat([df, feats], axis=1)
```

- [ ] **Step 4: Implementar `model.py`**

```python
# app/model.py
from datetime import date
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
from .data import make_dataset
from .features import build_features, FEATURE_NAMES
from .schemas import RiskOutput, Factor, ModelInfo

def _label(score: float) -> str:
    return "Alto" if score >= 66 else "Medio" if score >= 33 else "Bajo"

class ChurnModel:
    def __init__(self):
        self.clf = RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42)
        self._acc = 0.0
        self._n = 0

    def train(self) -> "ChurnModel":
        df = make_dataset()
        X, y = df[FEATURE_NAMES], df["fuga"]
        Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.25, random_state=42)
        self.clf.fit(Xtr, ytr)
        self._acc = float(accuracy_score(yte, self.clf.predict(Xte)))
        self._n = len(df)
        return self

    def info(self) -> ModelInfo:
        imp = dict(zip(FEATURE_NAMES, (round(float(i), 4) for i in self.clf.feature_importances_)))
        return ModelInfo(accuracy=round(self._acc, 4), n_samples=self._n, feature_importances=imp)

    def predict(self, row: dict) -> RiskOutput:
        feats = build_features(row)
        X = [[feats[k] for k in FEATURE_NAMES]]
        score = float(self.clf.predict_proba(X)[0][1]) * 100.0
        # Factores: importancia global * señal local (feature normalizada simple)
        importancias = dict(zip(FEATURE_NAMES, self.clf.feature_importances_))
        contribs = []
        for k in FEATURE_NAMES:
            signal = abs(feats[k]) if k != "satisfaccion_laboral" else abs(feats[k] - 5)
            contribs.append((k, float(importancias[k]) * (signal + 0.1)))
        total = sum(c for _, c in contribs) or 1.0
        factores = sorted(
            [Factor(nombre=k, impacto=round(v/total, 3)) for k, v in contribs],
            key=lambda f: f.impacto, reverse=True)[:4]
        # Alerta sanitaria
        alerta = False
        fv = row.get("fecha_vencimiento_permiso")
        if fv:
            d = fv if isinstance(fv, date) else date.fromisoformat(str(fv))
            alerta = 0 <= (d - date.today()).days <= 30
        if not row.get("credenciales_sanitarias_al_dia", True):
            alerta = True
        return RiskOutput(score_fuga_predictivo=round(score, 2), riesgo_fuga=_label(score),
                          alerta_permiso_sanitario=alerta, factores=factores)
```

- [ ] **Step 5: Correr y ver pasar** `.\.venv\Scripts\pytest tests/test_model.py -v` → PASS.
- [ ] **Step 6: Commit** `git commit -m "feat(analytics): dataset sintético + RandomForest churn"`

### Tarea 2.5: API FastAPI (TDD)

**Files:**
- Create: `backend-analytics/app/main.py`
- Test: `backend-analytics/tests/test_api.py`

- [ ] **Step 1: Escribir test que falla**

```python
# tests/test_api.py
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    assert client.get("/health").json()["status"] == "ok"

def test_predict_risk():
    r = client.post("/predict-risk", json=dict(
        antiguedad_meses=4, satisfaccion_laboral=2, salario=380.0, rol="Cajero",
        sede="Farmacia SAAS", turno="Rotativo", dias_vacaciones_disponibles=1,
        credenciales_sanitarias_al_dia=True))
    assert r.status_code == 200
    body = r.json()
    assert 0 <= body["score_fuga_predictivo"] <= 100
    assert body["riesgo_fuga"] in ("Bajo", "Medio", "Alto")
    assert len(body["factores"]) >= 1

def test_model_info():
    assert client.get("/model-info").json()["accuracy"] >= 0.7
```

- [ ] **Step 2: Correr y ver fallar** `.\.venv\Scripts\pytest tests/test_api.py -v` → FAIL.

- [ ] **Step 3: Implementar `main.py`**

```python
# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .model import ChurnModel
from .schemas import EmpleadoInput, RiskOutput, ModelInfo

app = FastAPI(title="Nexus Analytics", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

model = ChurnModel().train()  # entrenamiento simulado al arranque

@app.get("/health")
def health():
    return {"status": "ok", "model_samples": model.info().n_samples}

@app.post("/predict-risk", response_model=RiskOutput)
def predict_risk(emp: EmpleadoInput):
    return model.predict(emp.model_dump())

@app.post("/predict-batch", response_model=list[RiskOutput])
def predict_batch(empleados: list[EmpleadoInput]):
    return [model.predict(e.model_dump()) for e in empleados]

@app.get("/model-info", response_model=ModelInfo)
def model_info():
    return model.info()
```

- [ ] **Step 4: Correr y ver pasar** `.\.venv\Scripts\pytest -v` (todo) → PASS.
- [ ] **Step 5: Smoke run**

```powershell
.\.venv\Scripts\uvicorn app.main:app --port 8000
# en otra terminal: curl http://127.0.0.1:8000/health
```
Esperado: `{"status":"ok",...}`. Detener con Ctrl+C.

- [ ] **Step 6: Commit** `git commit -m "feat(analytics): API FastAPI predict-risk/batch/model-info"`

### Tarea 2.6: Notebook de análisis (entregable rúbrica)

**Files:**
- Create: `backend-analytics/notebook/analisis_churn.ipynb`

- [ ] **Step 1: Crear notebook** con celdas (usar la herramienta NotebookEdit o escribir JSON .ipynb válido) que cuenten una historia de análisis:
  1. Markdown: contexto COBECA + objetivo (riesgo de fuga).
  2. Código: `from app.data import make_dataset; df = make_dataset()` + `df.head()`, `df.describe()`.
  3. EDA con matplotlib/seaborn: distribución de satisfacción, tasa de fuga por sede, por turno, correlaciones (heatmap).
  4. Entrenamiento: split, RandomForest, `accuracy`, matriz de confusión, `classification_report`.
  5. Importancia de features (barh).
  6. Markdown: conclusiones (qué variables predicen la fuga, recomendaciones para COBECA).
  > Añadir `seaborn` y `matplotlib` a requirements.txt si no están: `matplotlib==3.10.0`, `seaborn==0.13.2`.

- [ ] **Step 2: Ejecutar el notebook de principio a fin** (verificar que todas las celdas corren sin error). Para imports `from app...`, lanzar Jupyter desde `backend-analytics/`.
- [ ] **Step 3: Commit** `git commit -m "feat(analytics): notebook de análisis de churn (entregable)"`

---

## FASE 3 — Frontend: fundación y sistema de diseño

> **Antes de tocar UI compleja, invocar la skill `frontend-design`** para que guíe la calidad visual "Editorial Pharma". Esta fase fija los tokens; las fases 4-7 los consumen.

### Tarea 3.1: Crear app Next.js + shadcn

**Files:**
- Create: `frontend/` (proyecto Next 16)

- [ ] **Step 1: create-next-app**

```bash
cd "c:/Users/gabod/Proyectos/Hackaton-2"
npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*" --no-turbopack
```
(Si pregunta interactivamente, aceptar App Router, Tailwind sí, src/ no, alias `@/*`.)

- [ ] **Step 2: init shadcn**

```bash
cd frontend && npx shadcn@latest init
```
Elegir: style **new-york**, base color **neutral**, CSS variables **yes**.

- [ ] **Step 3: Añadir componentes shadcn base**

```bash
npx shadcn@latest add button card badge table tabs dialog sheet input textarea avatar separator scroll-area sonner skeleton tooltip
```

- [ ] **Step 4: Instalar libs** `npm i recharts lucide-react @supabase/supabase-js @supabase/ssr clsx tailwind-merge`
- [ ] **Step 5: Verificar build** `npm run build` → Esperado: compila. Luego `git add -A && git commit -m "feat(frontend): scaffold next 16 + shadcn + libs"`

### Tarea 3.2: Sistema de diseño "Editorial Pharma" (tokens + fuentes)

**Files:**
- Modify: `frontend/app/globals.css`
- Modify: `frontend/app/layout.tsx`

- [ ] **Step 1: Definir tokens en `globals.css`** (modo oscuro cálido por defecto; valores oklch aproximando la paleta del spec — refinar visualmente con frontend-design). Sobrescribir el bloque `.dark` (y poner `.dark` por defecto en `<html>`):

```css
/* Paleta Editorial Pharma (oklch aprox). Ajustar finamente con frontend-design. */
.dark {
  --background: oklch(0.16 0.006 80);          /* #12110F carbón tibio */
  --foreground: oklch(0.96 0.008 85);          /* #F5F2EC off-white */
  --card: oklch(0.21 0.006 78);                /* #1C1A16 superficie */
  --card-foreground: oklch(0.96 0.008 85);
  --popover: oklch(0.21 0.006 78);
  --popover-foreground: oklch(0.96 0.008 85);
  --primary: oklch(0.72 0.17 162);             /* esmeralda #10B981 */
  --primary-foreground: oklch(0.18 0.02 160);
  --secondary: oklch(0.27 0.007 78);
  --secondary-foreground: oklch(0.96 0.008 85);
  --muted: oklch(0.27 0.007 78);
  --muted-foreground: oklch(0.72 0.008 80);    /* #A8A29A */
  --accent: oklch(0.76 0.12 75);               /* ámbar #D4A24E */
  --accent-foreground: oklch(0.2 0.03 70);
  --destructive: oklch(0.62 0.21 25);
  --border: oklch(0.30 0.007 78);              /* hairline #2A2722 */
  --input: oklch(0.30 0.007 78);
  --ring: oklch(0.72 0.17 162);
  --chart-1: oklch(0.72 0.17 162);             /* esmeralda */
  --chart-2: oklch(0.55 0.13 250);             /* cobalto #00529B */
  --chart-3: oklch(0.76 0.12 75);              /* ámbar */
  --chart-4: oklch(0.72 0.008 80);             /* neutro */
  --chart-5: oklch(0.62 0.21 25);              /* alerta */
  --radius: 1rem;                              /* rounded-2xl protagonista */
}
:root { color-scheme: dark; }
```

- [ ] **Step 2: Cargar fuentes en `layout.tsx`** (`next/font/google`): Fraunces (display, variable `--font-display`), Inter (`--font-sans`), JetBrains Mono (`--font-mono`). Poner `className="dark"` en `<html>`. Mapear en `@theme inline` de globals.css: `--font-sans`, `--font-mono`, y una utilidad `font-display`.

```tsx
// app/layout.tsx (extracto)
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
const display = Fraunces({ subsets:["latin"], variable:"--font-display", display:"swap" });
const sans = Inter({ subsets:["latin"], variable:"--font-sans", display:"swap" });
const mono = JetBrains_Mono({ subsets:["latin"], variable:"--font-mono", display:"swap" });
// <html lang="es" className={`dark ${display.variable} ${sans.variable} ${mono.variable}`}>
// metadata: title "Nexus · COBECA", description del producto
```

- [ ] **Step 3: Añadir utilidades en globals.css**: `.font-display { font-family: var(--font-display); }`, clase `.grain` opcional (overlay de ruido sutil con `background-image` data-uri o `::before`), y `--font-sans/--font-mono` dentro de `@theme inline`.
- [ ] **Step 4: Verificar** `npm run dev`, abrir http://localhost:3000 → fondo carbón cálido, fuentes cargadas. `git commit -m "feat(frontend): sistema de diseño Editorial Pharma (tokens + fuentes)"`

### Tarea 3.3: Cliente Supabase + tipos + datos

**Files:**
- Create: `frontend/.env.local`, `frontend/lib/supabase/client.ts`, `frontend/lib/supabase/server.ts`, `frontend/lib/database.types.ts`, `frontend/lib/types.ts`, `frontend/lib/mock-data.ts`

- [ ] **Step 1: `.env.local`** con los valores que imprimió `supabase start` (URL + anon + service role) y el resto del `.env.example`.
- [ ] **Step 2: Generar tipos** `cd ../database && npx supabase gen types typescript --local > ../frontend/lib/database.types.ts`
- [ ] **Step 3: Clientes Supabase** (`@supabase/ssr`): `client.ts` (browser, anon) y `server.ts` (server components, service role). Tipados con `Database`.
- [ ] **Step 4: `types.ts`** — re-exporta tipos de fila convenientes: `Empleado`, `CasoOraculo`, `AccionCaso`, `DocumentoPolitica`, y tipos de las vistas dashboard.
- [ ] **Step 5: `mock-data.ts`** — copia estática (arrays) equivalente al seed, para que las páginas rendericen aunque Supabase esté caído. Helpers `getEmpleados()`, `getCasos()`, etc., que intentan Supabase y caen a mock en error. (Robustez para la demo en vivo.)
- [ ] **Step 6: Verificar** un Server Component temporal que liste empleados desde Supabase. `git commit -m "feat(frontend): cliente supabase + tipos + fallback mock"`

### Tarea 3.4: App shell (navegación)

**Files:**
- Create: `frontend/components/shell/app-shell.tsx`, `frontend/components/shell/sidebar.tsx`, `frontend/components/shell/topbar.tsx`
- Modify: `frontend/app/layout.tsx` (envolver children en AppShell, excepto landing)

- [ ] **Step 1: Especificación del shell** — Sidebar izquierda colapsable (desktop) / sheet (móvil) con wordmark "Nexus" en Fraunces + nav: Oráculo, Comando, Historial, Dashboard (iconos lucide). Topbar con título de sección en serif, búsqueda fantasma, avatar. Estética: hairline borders, mucho aire, `rounded-2xl`. Mobile-first.
- [ ] **Step 2: Implementar** (usar frontend-design para el estilado). Marcar rutas activas.
- [ ] **Step 3: Verificar** navegación entre las 4 rutas (aunque las páginas estén vacías). `git commit -m "feat(frontend): app shell + navegación"`

---

## FASE 4 — Oráculo (chat IA + router híbrido)

### Tarea 4.1: Lógica del router híbrido (TDD, lógica pura)

**Files:**
- Create: `frontend/lib/oraculo/intent.ts`, `frontend/lib/oraculo/rag.ts`, `frontend/lib/oraculo/router.ts`, `frontend/lib/oraculo/fallback.ts`, `frontend/lib/oraculo/gemini.ts`
- Test: `frontend/lib/oraculo/router.test.ts`
- Create: `frontend/vitest.config.ts` (+ `npm i -D vitest`)

- [ ] **Step 1: Setup vitest** `npm i -D vitest` y `vitest.config.ts` mínimo (environment node). Añadir script `"test": "vitest run"` en package.json.

- [ ] **Step 2: Escribir test que falla** (`router.test.ts`)

```ts
import { describe, it, expect } from "vitest";
import { classifyIntent } from "./intent";

describe("classifyIntent", () => {
  it("rutea datos personales a SQL", () => {
    expect(classifyIntent("¿cuántos días de vacaciones tengo?").tipo).toBe("dato_personal");
    expect(classifyIntent("cuál es mi salario este mes").tipo).toBe("dato_personal");
  });
  it("rutea normativa a RAG", () => {
    expect(classifyIntent("¿cuál es el protocolo de cadena de frío?").tipo).toBe("politica");
    expect(classifyIntent("cómo manejo medicamentos controlados").tipo).toBe("politica");
  });
  it("default a politica/general", () => {
    expect(classifyIntent("hola").tipo).toBe("general");
  });
});
```

- [ ] **Step 3: Correr y ver fallar** `npm test` → FAIL.

- [ ] **Step 4: Implementar `intent.ts`** — clasificador por reglas (keywords) con tipos `"dato_personal" | "politica" | "general"`. `dato_personal`: regex sobre {vacaciones, salario, sueldo, días disponibles, antigüedad, permiso, credencial mía}. `politica`: {protocolo, cadena de frío, norma, manual, beneficio, turno, política, cómo, requisito}. Devuelve `{ tipo, entidades }`.

- [ ] **Step 5: Implementar `rag.ts`** — recuperación sobre `documentos_politica`: por ahora keyword-match (ranking por solapamiento de términos) que devuelve el doc + `seccion` para `fuente_manual_citada`. Interfaz `retrieve(pregunta): Promise<{contenido, titulo, seccion}[]>`. (Día D: conmutar a embeddings; dejar comentario `// TODO embeddings: usar columna embedding + match_documents`.)

- [ ] **Step 6: Implementar `gemini.ts`** — `askGemini(prompt): Promise<string|null>`; si `GEMINI_API_KEY` vacío → return null. Si hay key, llamar a la API REST de Gemini (`v1beta/models/${GEMINI_MODEL}:generateContent`). Manejar error → null.

- [ ] **Step 7: Implementar `fallback.ts`** — respuestas deterministas plausibles dado intent + contexto RAG/SQL (plantillas en español, citando la fuente). Garantiza demo sin key.

- [ ] **Step 8: Implementar `router.ts`** — `responder(pregunta, empleado)`:
  - `classifyIntent` → si `dato_personal`: consultar Supabase (SQL exacto) el campo del empleado y construir respuesta factual (anti-alucinación). Si `politica/general`: `retrieve` (RAG) → construir prompt con contexto → `askGemini`; si null → `fallback`. Devuelve `{ respuesta, topico, fuente_manual_citada, sentimiento, causas_raiz, ruta: "SQL"|"RAG" }`.

- [ ] **Step 9: Correr tests** `npm test` → PASS. `git commit -m "feat(oraculo): router híbrido RAG/SQL + gemini + fallback"`

### Tarea 4.2: Endpoint y UI del Oráculo

**Files:**
- Create: `frontend/app/api/oraculo/route.ts`, `frontend/app/oraculo/page.tsx`, `frontend/components/oraculo/chat.tsx`

- [ ] **Step 1: `route.ts`** — POST `{ pregunta, empleadoId }` → llama `responder()` → persiste un `casos_oraculo` (estado 'Nuevo', con tópico/sentimiento/causas/respuesta/fuente y `tiempo_respuesta_segundos`) → devuelve la respuesta + metadatos. (Cierra el ciclo: cada consulta queda registrada y aparece en /comando e /historial.)
- [ ] **Step 2: UI chat (`chat.tsx` + page)** — selector de "empleado actual" (simula sesión), burbujas de chat, indicador de ruta usada (chip "📚 RAG" o "🗄️ Dato exacto") y la fuente citada. Sugerencias rápidas ("¿Cuántos días de vacaciones tengo?", "Protocolo de cadena de frío"). Mobile-first, estética editorial.
- [ ] **Step 3: Verificar end-to-end** — preguntar un dato personal (responde con el valor real del empleado) y una normativa (responde citando manual). Confirmar que aparece una fila nueva en `casos_oraculo`.
- [ ] **Step 4: Commit** `git commit -m "feat(oraculo): endpoint + UI de chat con ciclo cerrado"`

---

## FASE 5 — Centro de Comando Operativo (`/comando`)

### Tarea 5.1: Datos + estructura de 3 pasos

**Files:**
- Create: `frontend/app/comando/page.tsx`, `frontend/components/comando/cola-tareas.tsx`, `frontend/components/comando/foco-analisis.tsx`, `frontend/components/comando/foco-accion.tsx`

- [ ] **Step 1: page (Server Component)** — carga casos en estado 'Nuevo'/'En Análisis' desde Supabase (con empleado join). Pasa a un componente cliente que maneja el paso seleccionado (estado local: `paso 0|1|2`, `casoActivo`).
- [ ] **Step 2: `cola-tareas.tsx` (Paso 0)** — lista vertical compacta; cada fila: chip de origen (Gmail/Chat Web/Farmacia Física con icono+color), nombre+sucursal, snippet de pregunta, hora, botón "Analizar y Actuar". Al click → paso 1.
- [ ] **Step 3: `foco-analisis.tsx` (Paso 1)** — muestra mensaje íntegro del empleado; bloque Oráculo: tópico (badge), tags de causa raíz (badges), y **recuadro ámbar** "⚠ Alerta de tendencia masiva en sedes" cuando el tópico del caso aparece ≥N veces en casos recientes (calcular del set cargado). Botón "Continuar a acción" → paso 2.
- [ ] **Step 4: `foco-accion.tsx` (Paso 2)** — respuesta pre-redactada (editable, textarea) + 3 botones que llaman a `/api/n8n/accion` con `tipo_accion`: "Crear Ticket", "Notificar Supervisor", "Aprobar y Archivar". Al confirmar → registra `acciones_caso`, actualiza `estado` del caso, vuelve a la cola con toast de éxito (sonner).
- [ ] **Step 5: Verificar** flujo 0→1→2 con un caso real; confirmar fila en `acciones_caso` y cambio de estado.
- [ ] **Step 6: Commit** `git commit -m "feat(comando): flujo enfocado cola→análisis→acción"`

---

## FASE 6 — Historial y Case Journey (`/historial`)

### Tarea 6.1: DataTable + panel de viaje

**Files:**
- Create: `frontend/app/historial/page.tsx`, `frontend/components/historial/data-table.tsx`, `frontend/components/historial/case-journey.tsx`

- [ ] **Step 1: page** — carga todos los casos (join empleado + acciones). 
- [ ] **Step 2: `data-table.tsx`** — tabla shadcn: columnas ID (corto), Colaborador, Sede, Canal, Tiempo de Resolución (formateado), Estado (badge por color: Nuevo=neutro, En Análisis=cobalto, En Seguimiento=ámbar, Resuelto=esmeralda, Verificado=esmeralda fuerte). Filtro por estado/sede y orden. Fila clickable → abre Case Journey (Sheet lateral).
- [ ] **Step 3: `case-journey.tsx` (Sheet)** — timeline vertical de 5 hitos: (1) Origen del feedback (pregunta íntegra + canal), (2) Diagnóstico IA (tópico, sentimiento, causas, fuente), (3) Acción ejecutada + responsable (de `acciones_caso`), (4) Micro-encuesta de cierre (estrellas 1-5 desde `satisfaccion_cierre` + comentario), (5) Recomendación algorítmica (`recomendacion_mejora`). Diseño editorial con conectores hairline.
- [ ] **Step 4: Verificar** abrir varios casos; los resueltos muestran los 5 hitos completos.
- [ ] **Step 5: Commit** `git commit -m "feat(historial): datatable + case journey de 5 hitos"`

---

## FASE 7 — Dashboard de Inteligencia Ejecutiva (`/dashboard`)

### Tarea 7.1: KPIs + 4 widgets

**Files:**
- Create: `frontend/app/dashboard/page.tsx`, `frontend/components/dashboard/kpi-cards.tsx`, `frontend/components/dashboard/{tendencia,fricciones,cumplimiento,heatmap}.tsx`

- [ ] **Step 1: page (Server Component)** — consulta las vistas `v_kpis`, `v_tendencia_sentimiento`, `v_top_fricciones`, `v_cumplimiento_regentes`, `v_heatmap_consultas`. Además, opcional: llamar al servicio Python `/predict-batch` con los empleados para mostrar riesgo agregado en vivo (sino, usar `riesgo_fuga` del seed).
- [ ] **Step 2: `kpi-cards.tsx`** — 4 tarjetas: Total empleados, Riesgo alto (esmeralda→ámbar→rojo según), Casos abiertos, CSAT promedio (estrellas). Cifras en JetBrains Mono grande.
- [ ] **Step 3: `tendencia.tsx`** — Recharts LineChart: índice de sentimiento por día, dos series (CEDI vs Farmacia SAAS). Colores chart-1/chart-2. Animación de entrada.
- [ ] **Step 4: `fricciones.tsx`** — BarChart horizontal Top fricciones (de `v_top_fricciones`). 
- [ ] **Step 5: `cumplimiento.tsx`** — PieChart/Donut cumplimiento regentes (al_dia/por_vencer/vencidas), centro con %.
- [ ] **Step 6: `heatmap.tsx`** — grid simulado día-semana × turno con celdas de intensidad (de `v_heatmap_consultas`); leyenda. (Recharts no tiene heatmap nativo: implementar con divs/CSS grid coloreados por valor.)
- [ ] **Step 7: Verificar** las 4 visualizaciones con datos del seed; responsive. 
- [ ] **Step 8: Commit** `git commit -m "feat(dashboard): KPIs + 4 widgets ejecutivos"`

---

## FASE 8 — n8n: orquestación y contratos

### Tarea 8.1: Contratos JSON

**Files:**
- Create: `n8n/n8n-contracts.json`

- [ ] **Step 1: Escribir contratos** documentando payloads exactos (request/response) para:
  - `POST /webhook/oraculo-consulta` (inbound): `{ canal_origen, empleado: {id,nombre,correo,sede,sucursal}, pregunta_completa, timestamp }` → response `{ topico_principal, analisis_sentimiento, causas_raiz[], respuesta_ia, fuente_manual_citada }`.
  - `POST /webhook/accion-caso`: `{ caso_id, tipo_accion, responsable, payload }` → `{ resultado, ticket_id? }`.
  - `POST /webhook/encuesta-cierre` (trigger): `{ caso_id, empleado_correo, plantilla:"csat" }` → `{ enviado:true, canal:"Gmail" }`.
  - Incluir descripción de cada campo y un ejemplo por contrato. Documentar también el header `x-nexus-signature` (placeholder de auth día D).

- [ ] **Step 2: Commit** `git commit -m "feat(n8n): contratos JSON de webhooks"`

### Tarea 8.2: Endpoints mock que cumplen el contrato

**Files:**
- Create: `frontend/app/api/n8n/consulta/route.ts`, `frontend/app/api/n8n/accion/route.ts`, `frontend/app/api/n8n/encuesta/route.ts`
- Create: `frontend/lib/analytics.ts`, `frontend/app/api/predict/route.ts`

- [ ] **Step 1: `accion/route.ts`** — recibe el contrato de acción, inserta `acciones_caso`, actualiza estado del caso; si `tipo_accion === "Aprobar y Archivar"` dispara internamente `encuesta`. Devuelve la forma exacta del contrato. (Si `N8N_WEBHOOK_BASE` está definido, hace forward al n8n real en vez de mockear.)
- [ ] **Step 2: `encuesta/route.ts`** — registra `acciones_caso` tipo "Enviar Encuesta"; simula envío (log). Forma del contrato.
- [ ] **Step 3: `consulta/route.ts`** — alias del flujo del Oráculo para ingreso desde canales externos (reusa `responder()`), persiste caso con el `canal_origen` recibido.
- [ ] **Step 4: `analytics.ts` + `predict/route.ts`** — cliente a `ANALYTICS_URL`; proxy `/api/predict` que reenvía a `/predict-risk` del servicio Python (evita CORS/exponer URL).
- [ ] **Step 5: Verificar** que `/comando` (Fase 5) dispara estos endpoints correctamente. `git commit -m "feat(n8n): endpoints mock + proxy analytics (contrato exacto)"`

### Tarea 8.3: Docker compose + workflow starter

**Files:**
- Create: `docker-compose.yml` (raíz), `n8n/workflows/oraculo-ciclo-cerrado.json`

- [ ] **Step 1: `docker-compose.yml`** — servicios: `analytics` (build de `backend-analytics`, puerto 8000) y `n8n` (imagen `n8nio/n8n`, puerto 5678, volumen `n8n/data`, env básico). Crear `backend-analytics/Dockerfile` (python slim, instalar requirements, uvicorn). Supabase queda con su propio CLI (documentar en README).
- [ ] **Step 2: `oraculo-ciclo-cerrado.json`** — workflow n8n exportado/plantilla con nodos: Webhook (consulta) → HTTP Request (al frontend `/api/oraculo` o a Gemini) → respuesta; y un branch para acción→encuesta. Sirve como punto de partida el día D.
- [ ] **Step 3: Verificar** `docker compose up analytics` levanta el servicio y `/health` responde. (n8n opcional para hoy.) `git commit -m "feat(infra): docker-compose analytics + n8n + workflow starter"`

---

## FASE 9 — Pitch, pulido y verificación final

### Tarea 9.1: Documento de pitch

**Files:**
- Create: `docs/pitch.md`

- [ ] **Step 1: Escribir pitch** con los 4 puntos exactos de la rúbrica (Problema, Solución, Funcionamiento, Impacto) usando el storytelling ya redactado en el spec, ajustado al nombre "Nexus" y a lo realmente construido. Añadir guion de demo (orden de pantallas a mostrar) y respuestas Q&A anticipadas (técnicas y de negocio).
- [ ] **Step 2: Commit** `git commit -m "docs: pitch + guion de demo"`

### Tarea 9.2: Pulido visual con skills de diseño

- [ ] **Step 1:** Invocar `impeccable` / `ui-ux-pro-max` sobre cada pantalla para refinar jerarquía, espaciado, micro-interacciones y consistencia "Editorial Pharma". Usar Playwright (MCP) para tomar screenshots de las 5 pantallas (desktop + móvil) y revisar.
- [ ] **Step 2:** Ajustes inline. Commit `git commit -m "polish: refinamiento visual editorial pharma"`

### Tarea 9.3: Verificación end-to-end (skill verification-before-completion)

- [ ] **Step 1:** Levantar todo: `supabase start` → `uvicorn` (o `docker compose up analytics`) → `npm run dev`. 
- [ ] **Step 2:** Recorrido completo del ciclo cerrado: Oráculo (pregunta dato + normativa) → aparece en Comando → acción dispara n8n mock + registra acción → aparece en Historial con case journey → Dashboard refleja métricas. 
- [ ] **Step 3:** `cd frontend && npm run build` (sin errores) + `npm test` (vitest verde) + `cd backend-analytics && pytest` (verde).
- [ ] **Step 4:** Actualizar README con instrucciones finales verificadas. Commit `git commit -m "chore: verificación e2e + README final"`

---

## Self-review (cobertura del spec)

- §5 Identidad visual → Fase 3.2 (tokens, fuentes) + 9.2 (pulido). ✓
- §6 Modelo de datos (esquema + documentos_politica + acciones_caso + vistas + seed) → Fase 1.2-1.7. ✓
- §7 Motor analítico (FastAPI, features, RandomForest, endpoints, notebook) → Fase 2. ✓
- §8 Frontend 5 pantallas → Fases 3 (shell, landing en 3.4/3.2), 4 (oráculo), 5 (comando), 6 (historial), 7 (dashboard). ✓
- §9 n8n (compose, contratos, mock, workflow) → Fase 8. ✓
- §10 Entregables (.zip, notebook, contratos, pitch) → Fases 2.6, 8.1, 9.1. ✓
- §11 Criterios → cubiertos transversalmente; demo en 9.3. ✓
- "Listo para enchufar día D" (Gemini key, supabase link, n8n url) → env-driven en 4.1/8.2 + README. ✓

**Pendiente menor a decidir en ejecución:** landing `/` (page.tsx) — incluida en Fase 3.2/3.4; si falta detalle, tratar como pantalla editorial de entrada con CTA a /oraculo y /dashboard.
