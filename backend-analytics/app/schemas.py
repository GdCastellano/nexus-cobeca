"""Contratos de entrada/salida del motor analítico (pydantic)."""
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
