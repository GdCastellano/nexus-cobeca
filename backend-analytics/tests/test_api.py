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
