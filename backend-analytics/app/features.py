"""Feature engineering para el modelo de riesgo de fuga (churn) de COBECA."""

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
    """Convierte un registro de empleado en el vector de features del modelo."""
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
