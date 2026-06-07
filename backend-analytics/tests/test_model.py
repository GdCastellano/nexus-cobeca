from datetime import date, timedelta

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
    m = ChurnModel().train()
    out = m.predict(dict(antiguedad_meses=12, satisfaccion_laboral=6, salario=900.0,
        rol="Farmacéutico Regente", sede="Farmacia SAAS", turno="Diurno",
        dias_vacaciones_disponibles=10, credenciales_sanitarias_al_dia=True,
        fecha_vencimiento_permiso=(date.today() + timedelta(days=15)).isoformat()))
    assert out.alerta_permiso_sanitario is True
