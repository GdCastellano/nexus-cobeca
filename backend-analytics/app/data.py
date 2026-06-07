"""Generación de un dataset sintético de empleados COBECA para entrenar el modelo.

El riesgo de fuga (etiqueta `fuga`) se genera con una relación causal explícita
sobre las features, de modo que el modelo aprenda señales interpretables:
baja satisfacción, poca antigüedad, turnos rotativos/nocturnos, salario bajo
relativo al rol, ser de Farmacia SAAS, pocas vacaciones y credenciales vencidas.
"""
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
        base = {"Administrativo": 700, "Operador de Almacén": 450,
                "Farmacéutico Regente": 900, "Cajero": 500}[rol]
        rows.append(dict(
            antiguedad_meses=int(rng.integers(1, 120)),
            satisfaccion_laboral=int(rng.integers(1, 11)),
            salario=float(max(200, rng.normal(base, base * 0.18))),
            rol=rol, sede=sede, turno=turno,
            dias_vacaciones_disponibles=int(rng.integers(0, 20)),
            credenciales_sanitarias_al_dia=bool(rng.random() > 0.12),
        ))
    df = pd.DataFrame(rows)
    feats = pd.DataFrame([build_features(r) for r in rows])[FEATURE_NAMES]
    logit = (
        -0.45 * (feats.satisfaccion_laboral - 5)
        - 0.015 * feats.antiguedad_meses
        + 0.9 * feats.turno_rotativo + 0.5 * feats.turno_nocturno
        - 0.7 * feats.salario_relativo_rol
        + 0.6 * feats.es_farmacia_saas
        + 0.8 * feats.vacaciones_bajas
        + 0.6 * feats.credenciales_vencidas
        - 0.6  # intercepto: tasa base de fuga realista (~30%), no inflada
    )
    prob = 1 / (1 + np.exp(-logit))
    # Solo agregamos las features "engineered" que no existen ya en df como
    # columnas crudas (evita nombres duplicados, que sklearn 1.9 rechaza).
    extra = [c for c in FEATURE_NAMES if c not in df.columns]
    out = pd.concat([df, feats[extra]], axis=1)
    out["fuga"] = (rng.random(n) < prob).astype(int)
    return out
