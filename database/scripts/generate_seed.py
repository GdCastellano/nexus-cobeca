"""Genera database/supabase/seed.sql con datos realistas y deterministas.

Uso (desde la raíz del repo):  python database/scripts/generate_seed.py
"""
import os
import random

random.seed(2026)

OUT = os.path.join(os.path.dirname(__file__), "..", "supabase", "seed.sql")


def q(s: str) -> str:
    """Literal SQL con comillas simples escapadas."""
    return "'" + str(s).replace("'", "''") + "'"


def arr(tags) -> str:
    return "ARRAY[" + ",".join(q(t) for t in tags) + "]::text[]"


# --------------------------------------------------------------------------
# 1) Políticas (base de conocimiento RAG)
# --------------------------------------------------------------------------
POLITICAS = [
    ("Manual de Beneficios", "Sección 4 — Vacaciones", "Beneficios",
     "Cada colaborador acumula 15 días hábiles de vacaciones al año, prorrateados por mes trabajado. "
     "La solicitud se hace con 15 días de anticipación a través del portal de RRHH."),
    ("Manual de Beneficios", "Sección 7 — Bonos", "Beneficios",
     "El bono nocturno corresponde a un 30% adicional sobre la hora base para turnos entre 10pm y 6am. "
     "Se liquida en la quincena siguiente al turno trabajado."),
    ("Protocolo Sanitario", "Cadena de Frío", "Sanitario",
     "Los medicamentos termolábiles deben mantenerse entre 2°C y 8°C. Ante una falla de refrigeración, "
     "reportar de inmediato a Infraestructura y trasladar el inventario a la nevera de respaldo."),
    ("Protocolo Sanitario", "Medicamentos Controlados", "Sanitario",
     "El despacho de medicamentos controlados exige récord en el libro oficial y verificación de la "
     "credencial vigente del Farmacéutico Regente responsable del turno."),
    ("Protocolo Sanitario", "Credenciales Regente", "Sanitario",
     "La credencial sanitaria del Farmacéutico Regente debe renovarse antes de su vencimiento. "
     "Operar con credencial vencida expone a la sucursal a multas regulatorias y cierre temporal."),
    ("Reglamento de Turnos", "Rotación", "Turnos",
     "Ningún colaborador puede acumular más de 6 turnos nocturnos consecutivos. La rotación se publica "
     "semanalmente y los cambios se gestionan con el Supervisor de Sucursal."),
    ("Reglamento de Turnos", "Días de Descanso", "Turnos",
     "Cada colaborador tiene derecho a dos días de descanso semanal. Las farmacias 24h coordinan el "
     "descanso de forma escalonada para no afectar la atención."),
    ("Política de Nómina", "Fechas de Pago", "Nómina",
     "La nómina se paga en dos quincenas: los días 15 y último de cada mes. Los reclamos de nómina se "
     "atienden dentro de las 48 horas siguientes a través del Oráculo o RRHH."),
    ("Política de TI", "Accesos a Sistemas", "TI",
     "El restablecimiento de credenciales del punto de venta o del sistema de inventario se solicita a "
     "la mesa de ayuda de TI y se resuelve el mismo día hábil."),
    ("Manual de Beneficios", "Sección 9 — Seguro HCM", "Beneficios",
     "El seguro de Hospitalización, Cirugía y Maternidad (HCM) cubre al colaborador y su grupo familiar "
     "directo. La activación de emergencias es 24/7 mediante la línea del asegurador."),
]

# --------------------------------------------------------------------------
# 2) Empleados
# --------------------------------------------------------------------------
NOMBRES = ["Ana", "Luis", "María", "José", "Carmen", "Pedro", "Luisa", "Carlos", "Daniela",
           "Miguel", "Gabriela", "Andrés", "Valentina", "Rafael", "Patricia", "Jesús",
           "Yolanda", "Eduardo", "Rosa", "Francisco", "Adriana", "Héctor", "Beatriz", "Iván"]
APELLIDOS = ["González", "Rodríguez", "Pérez", "Martínez", "García", "Hernández", "López",
             "Sánchez", "Ramírez", "Torres", "Flores", "Rivas", "Díaz", "Mendoza", "Castro",
             "Álvarez", "Romero", "Suárez", "Blanco", "Guerra"]

SUC_SAAS = ["Farmacia SAAS Sabana Grande", "Farmacia SAAS Chacao", "Farmacia SAAS La Candelaria",
            "Farmacia SAAS Maracaibo Norte", "Farmacia SAAS Valencia Centro", "Farmacia SAAS Barquisimeto"]
SUC_CEDI = ["CEDI Caracas", "CEDI Valencia", "CEDI Maracaibo"]
SALARIO_BASE = {"Administrativo": 700, "Operador de Almacén": 450, "Farmacéutico Regente": 900, "Cajero": 500}

empleados = []
correos = set()
for i in range(1, 51):
    nom = f"{random.choice(NOMBRES)} {random.choice(APELLIDOS)}"
    # Distribución de sede
    r = random.random()
    if r < 0.18:
        sede, sucursal = "Corporativo", "Torre COBECA Caracas"
        rol = random.choice(["Administrativo", "Administrativo", "Farmacéutico Regente"])
    elif r < 0.42:
        sede, sucursal = "Centro de Distribución", random.choice(SUC_CEDI)
        rol = random.choice(["Operador de Almacén", "Operador de Almacén", "Administrativo"])
    else:
        sede, sucursal = "Farmacia SAAS", random.choice(SUC_SAAS)
        rol = random.choice(["Cajero", "Cajero", "Farmacéutico Regente"])

    if sede == "Farmacia SAAS":
        turno = random.choice(["Diurno", "Nocturno", "Rotativo", "Rotativo"])
    elif sede == "Centro de Distribución":
        turno = random.choice(["Diurno", "Nocturno", "Rotativo"])
    else:
        turno = "Diurno"

    base = correo_base = (nom.split()[0][0] + nom.split()[1]).lower()
    correo = f"{base}{i}@cobeca.com"
    salario = round(SALARIO_BASE[rol] * random.uniform(0.8, 1.25), 2)
    satisf = random.randint(2, 10) if sede != "Farmacia SAAS" else random.randint(1, 8)
    antig = random.randint(2, 110)
    vac = random.randint(0, 18)

    cred_ok = True
    fvenc = "NULL"
    if rol == "Farmacéutico Regente":
        rr = random.random()
        if rr < 0.18:                 # vencida
            cred_ok = False
            fvenc = "current_date - interval '%d days'" % random.randint(5, 60)
        elif rr < 0.45:               # por vencer (<30 días)
            fenc_days = random.randint(3, 28)
            fvenc = "current_date + interval '%d days'" % fenc_days
        else:
            fvenc = "current_date + interval '%d days'" % random.randint(120, 400)

    # Score de riesgo heurístico (para que el dashboard tenga datos sin el servicio Python)
    score = 18
    score += (10 - satisf) * 4.5
    score += 12 if sede == "Farmacia SAAS" else 0
    score += 10 if turno == "Rotativo" else (6 if turno == "Nocturno" else 0)
    score += 8 if vac <= 4 else 0
    score += 10 if not cred_ok else 0
    score -= antig * 0.12
    score = max(2, min(96, round(score, 2)))
    riesgo = "Alto" if score >= 66 else "Medio" if score >= 33 else "Bajo"

    empleados.append(dict(nombre=nom, correo=correo, sede=sede, sucursal=sucursal, rol=rol,
                          turno=turno, antig=antig, salario=salario, satisf=satisf,
                          cred_ok=cred_ok, fvenc=fvenc, vac=vac, riesgo=riesgo, score=score))

# --------------------------------------------------------------------------
# 3) Casos del Oráculo
# --------------------------------------------------------------------------
TOPICOS = {
    "Nómina": dict(
        canal=["Web Chat", "Gmail", "Farmacia Física"],
        preguntas=["¿Cuándo cae el pago de la quincena?",
                   "No me llegó el bono nocturno del mes pasado, ¿qué hago?",
                   "Me descontaron de más en el recibo de pago, necesito una revisión.",
                   "¿Cómo solicito una constancia de trabajo con sueldo?"],
        causas=["papeleo", "lentitud", "nómina"],
        fuente="Política de Nómina — Fechas de Pago",
        resp="Según la política de nómina de COBECA, los pagos se realizan los días 15 y último de cada mes; tu caso fue escalado para revisión en menos de 48 horas."),
    "Siniestros/Salud": dict(
        canal=["Web Chat", "Gmail"],
        preguntas=["¿Cómo activo el seguro HCM para una emergencia familiar?",
                   "Necesito el reembolso de una consulta médica, ¿cuál es el proceso?",
                   "¿El seguro cubre a mis hijos menores de edad?"],
        causas=["papeleo", "seguro", "lentitud"],
        fuente="Manual de Beneficios — Sección 9 — Seguro HCM",
        resp="El seguro HCM cubre a tu grupo familiar directo y la activación de emergencias es 24/7 vía la línea del asegurador, como indica el Manual de Beneficios."),
    "Turnos": dict(
        canal=["Web Chat", "Farmacia Física", "Redes Sociales"],
        preguntas=["Llevo tres semanas seguidas en turno nocturno, ¿es normal?",
                   "¿Puedo cambiar mi turno rotativo de esta semana?",
                   "¿Cómo solicito mis dos días de descanso semanal?"],
        causas=["turnos", "sobrecarga", "rotación"],
        fuente="Reglamento de Turnos — Rotación",
        resp="El reglamento limita a 6 los turnos nocturnos consecutivos; tu solicitud de ajuste fue notificada al Supervisor de Sucursal para reorganizar la rotación."),
    "TI": dict(
        canal=["Web Chat", "Farmacia Física"],
        preguntas=["No puedo acceder al sistema de inventario, me da error.",
                   "Se me bloqueó el usuario del punto de venta.",
                   "El lector de código de barras dejó de funcionar."],
        causas=["sistemas", "accesos", "lentitud"],
        fuente="Política de TI — Accesos a Sistemas",
        resp="La mesa de ayuda de TI restablece accesos el mismo día hábil; tu solicitud fue registrada para resolución inmediata."),
    "Infraestructura": dict(
        canal=["Farmacia Física", "Web Chat", "Redes Sociales"],
        preguntas=["El aire acondicionado está dañado y temo por la cadena de frío.",
                   "La nevera de refrigerados no enfría bien, hay medicamentos en riesgo.",
                   "Falta dotación de medicamentos básicos en la sucursal."],
        causas=["cadena de frío", "dotación", "infraestructura"],
        fuente="Protocolo Sanitario — Cadena de Frío",
        resp="Activamos el protocolo de cadena de frío: el inventario termolábil debe trasladarse a la nevera de respaldo (2°C–8°C) y se notificó a Infraestructura con prioridad alta."),
}
SENTIMIENTOS = ["Positivo", "Neutro", "Negativo"]
ESTADOS = ["Nuevo", "En Análisis", "En Seguimiento", "Resuelto", "Verificado"]
RECS = ["Reforzar dotación preventiva en la sucursal.",
        "Capacitar al supervisor en gestión de turnos rotativos.",
        "Automatizar el aviso de pago de bonos para reducir consultas.",
        "Plan de mantenimiento preventivo de refrigeración.",
        "Recordatorio proactivo de renovación de credenciales."]
COMENTARIOS = ["Me resolvieron rápido, gracias.", "La respuesta fue clara.",
               "Buena atención pero tardó un poco.", "Excelente, justo lo que necesitaba.",
               "Aún tengo dudas pero avanzó."]

casos = []
for k in range(40):
    topico = random.choice(list(TOPICOS.keys()))
    t = TOPICOS[topico]
    emp_id = random.randint(1, 50)
    canal = random.choice(t["canal"])
    pregunta = random.choice(t["preguntas"])
    # sesgo de sentimiento negativo en infra/turnos
    if topico in ("Infraestructura", "Turnos"):
        sent = random.choice(["Negativo", "Negativo", "Neutro"])
    else:
        sent = random.choice(SENTIMIENTOS)
    causas = random.sample(t["causas"], k=random.randint(1, len(t["causas"])))
    # estado: ~15 cerrados, ~8 nuevos/análisis, resto seguimiento
    if k < 16:
        estado = random.choice(["Resuelto", "Verificado"])
    elif k < 24:
        estado = random.choice(["Nuevo", "En Análisis"])
    else:
        estado = "En Seguimiento"
    dias = random.randint(0, 29)
    horas = random.randint(0, 23)
    created = "now() - interval '%d days %d hours'" % (dias, horas)
    cerrado = estado in ("Resuelto", "Verificado")
    casos.append(dict(emp_id=emp_id, canal=canal, pregunta=pregunta, sent=sent,
                      topico=topico, causas=causas, resp=t["resp"], fuente=t["fuente"],
                      estado=estado, trs=random.randint(20, 280), created=created,
                      satis=(random.randint(3, 5) if cerrado else None),
                      coment=(random.choice(COMENTARIOS) if cerrado else None),
                      rec=(random.choice(RECS) if cerrado else None)))

# --------------------------------------------------------------------------
# Emisión del SQL
# --------------------------------------------------------------------------
lines = ["-- seed.sql — GENERADO por database/scripts/generate_seed.py (no editar a mano)",
         "-- Datos de demostración de Nexus COBECA.", ""]

lines.append("insert into documentos_politica (titulo, seccion, categoria, contenido) values")
vals = [f"  ({q(ti)}, {q(se)}, {q(ca)}, {q(co)})" for (ti, se, ca, co) in POLITICAS]
lines.append(",\n".join(vals) + ";\n")

lines.append("insert into empleados (nombre, correo, sede, sucursal, rol, turno, antiguedad_meses, "
             "salario, satisfaccion_laboral, credenciales_sanitarias_al_dia, fecha_vencimiento_permiso, "
             "dias_vacaciones_disponibles, riesgo_fuga, score_fuga_predictivo) values")
vals = []
for e in empleados:
    vals.append(
        f"  ({q(e['nombre'])}, {q(e['correo'])}, {q(e['sede'])}, {q(e['sucursal'])}, {q(e['rol'])}, "
        f"{q(e['turno'])}, {e['antig']}, {e['salario']}, {e['satisf']}, {str(e['cred_ok']).lower()}, "
        f"{e['fvenc']}, {e['vac']}, {q(e['riesgo'])}, {e['score']})")
lines.append(",\n".join(vals) + ";\n")

lines.append("insert into casos_oraculo (empleado_id, canal_origen, pregunta_completa, "
             "analisis_sentimiento, topico_principal, causas_raiz, respuesta_ia, fuente_manual_citada, "
             "estado, tiempo_respuesta_segundos, satisfaccion_cierre, comentario_cierre, "
             "recomendacion_mejora, created_at) values")
vals = []
for c in casos:
    satis = c["satis"] if c["satis"] is not None else "NULL"
    coment = q(c["coment"]) if c["coment"] else "NULL"
    rec = q(c["rec"]) if c["rec"] else "NULL"
    vals.append(
        f"  ({c['emp_id']}, {q(c['canal'])}, {q(c['pregunta'])}, {q(c['sent'])}, {q(c['topico'])}, "
        f"{arr(c['causas'])}, {q(c['resp'])}, {q(c['fuente'])}, {q(c['estado'])}, {c['trs']}, "
        f"{satis}, {coment}, {rec}, {c['created']})")
lines.append(",\n".join(vals) + ";\n")

# Acciones para casos cerrados (referencia por subconsulta; no requiere uuids en Python)
lines.append("""-- Acciones de los casos cerrados (alimenta la línea de tiempo del case journey)
insert into acciones_caso (caso_id, tipo_accion, responsable, payload, resultado, created_at)
select c.id,
       (array['Crear Ticket','Notificar Supervisor de Sucursal','Aprobar y Archivar'])[1 + (row_number() over () %% 3)::int],
       (array['Gerente RRHH','Supervisor Sucursal','Coordinador Regional'])[1 + (row_number() over () %% 3)::int],
       jsonb_build_object('origen','seed','topico',c.topico_principal),
       'Confirmado',
       c.created_at + interval '2 hours'
from casos_oraculo c
where c.estado in ('Resuelto','Verificado');

-- Encuesta de cierre despachada para los casos verificados
insert into acciones_caso (caso_id, tipo_accion, responsable, payload, resultado, created_at)
select c.id, 'Enviar Encuesta', 'Sistema Nexus',
       jsonb_build_object('plantilla','csat'), 'Confirmado', c.created_at + interval '3 hours'
from casos_oraculo c
where c.estado = 'Verificado';
""".replace("%%", "%"))

with open(OUT, "w", encoding="utf-8") as f:
    f.write("\n".join(lines))

print("seed.sql generado:", os.path.abspath(OUT))
print(f"  políticas={len(POLITICAS)} empleados={len(empleados)} casos={len(casos)}")
