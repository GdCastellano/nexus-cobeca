# 🧠 Nexus · COBECA — Pitch

> El Cerebro Organizacional de COBECA y Farmacias SAAS · **Reto 3: Centralización del poder de los datos**

---

## A. Problema

El grupo **COBECA** y su red de **Farmacias SAAS** operan con una fuerza laboral masiva y geográficamente dispersa: personal corporativo, operadores de centros de distribución y personal de atención en farmacias 24 horas con turnos rotativos. Hoy, la información de estos colaboradores vive **aislada en silos y hojas de cálculo**. Esto provoca tres dolores críticos:

1. **Gestión lenta y burocrática** de las consultas internas (nómina, turnos, beneficios), que quema el tiempo de RRHH.
2. **Ceguera estratégica:** la directiva no detecta a tiempo la **rotación de personal crítico** —en especial los **farmacéuticos regentes**— poniendo en riesgo la continuidad operativa.
3. **Riesgo regulatorio sanitario:** credenciales que vencen sin aviso, exponiendo a multas y cierres.

## B. Solución

**Nexus** es una plataforma de inteligencia organizacional de **ciclo cerrado** con dos frentes:

- **Oráculo 24/7** — un chat conversacional, accesible desde el móvil, que resuelve las dudas del empleado al instante.
- **Inteligencia ejecutiva** — un panel que convierte cada interacción en **métricas predictivas** de retención de talento y cumplimiento sanitario.

El ciclo se cierra: *consulta → diagnóstico de IA → acción → micro-encuesta de satisfacción → recomendación de mejora*. De datos aislados a continuidad del negocio.

## C. Funcionamiento (metodología técnica)

Arquitectura modular en cuatro piezas:

1. **Enrutamiento Híbrido (el diferenciador).** El Oráculo no solo "habla": actúa como **Router Agent**.
   - Pregunta de **normativa** ("¿protocolo de cadena de frío?") → **RAG** sobre los manuales de COBECA, citando la fuente.
   - Pregunta de **dato personal** ("¿cuántos días de vacaciones tengo?") → **consulta SQL exacta** a la base estructurada. **Cero alucinación**: el dato sale de la BD, no del modelo.
2. **Motor analítico (Python).** Pandas + NumPy + **scikit-learn (RandomForest, ~0.80 de accuracy)** calcula el **riesgo de fuga** de cada colaborador y expone factores explicables vía FastAPI.
3. **Base de datos centralizada (Supabase/Postgres).** Empleados, casos, políticas (con `pgvector` listo para embeddings) y log de acciones; vistas que alimentan el dashboard.
4. **Orquestación (n8n).** Captura consultas de cualquier canal (Gmail, web, redes) y dispara acciones y la micro-encuesta de cierre. El frontend ya cumple los contratos JSON exactos.

LLM real (Gemini) con **fallback determinista**: la demo funciona sin credenciales y el día del evento basta una variable de entorno para activar el modelo real.

## D. Impacto

Nexus redefine la estrategia de RRHH en COBECA:

- **−80%** en tiempo de resolución de consultas administrativas rutinarias (autoservicio 24/7).
- **Cero multas sanitarias** por credenciales vencidas, gracias a alertas proactivas (<30 días).
- **Retención predictiva:** identificar y mitigar la fuga de personal crítico *antes* de que afecte la atención en las Farmacias SAAS.

Pasamos de **almacenar** datos aislados a **usarlos** para proteger la continuidad del negocio.

---

## 🎬 Guion de demo (5 min)

1. **Landing** (`/`): el "qué" en una frase. → botón *Abrir el Oráculo*.
2. **Oráculo** (`/oraculo`):
   - Pregunta de dato: *"¿cuántos días de vacaciones tengo?"* → responde con el **valor exacto** (chip "Dato exacto · SQL").
   - Pregunta de norma: *"¿cuál es el protocolo de cadena de frío?"* → responde citando el manual (chip "Política · RAG").
   - *Remate:* "ambas quedaron registradas como casos → así se cierra el ciclo".
3. **Comando** (`/comando`): tomar un caso de la cola → ver el análisis (tópico, causas, **alerta de tendencia masiva**) → ejecutar *Crear Ticket* (dispara n8n, cambia el estado).
4. **Historial** (`/historial`): abrir un caso resuelto → **Case Journey de 5 hitos** (origen → diagnóstico → acción → encuesta ⭐ → recomendación).
5. **Dashboard** (`/dashboard`): cerrar con los KPIs predictivos, el top de fricciones y el cumplimiento sanitario.

## 🛡️ Defensa (Q&A anticipado)

- **¿No es solo un chatbot con n8n?** No. El núcleo es el **enrutamiento híbrido RAG/SQL** (anti-alucinación en datos) + un **modelo predictivo real** en scikit-learn. n8n es el sistema nervioso, no el cerebro.
- **¿Los datos son reales?** Es un dataset realista sembrado (50 empleados, 40 casos). El pipeline de datos (EDA → entrenamiento → evaluación) está en el notebook `analisis_churn.ipynb`.
- **¿Cómo escala a producción?** Supabase local → cloud con `db push`; Gemini real con una env var; n8n real apuntando `N8N_WEBHOOK_BASE`. Sin reescritura.
- **¿Y la privacidad/seguridad?** El MVP usa sesión simulada; la ruta a producción añade Supabase Auth + verificación de scope por caso + HMAC en los webhooks (documentado).
