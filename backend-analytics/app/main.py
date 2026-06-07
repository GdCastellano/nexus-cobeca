"""API FastAPI del motor analítico de Nexus COBECA."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .model import ChurnModel
from .schemas import EmpleadoInput, RiskOutput, ModelInfo

app = FastAPI(title="Nexus Analytics", version="1.0.0")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"],
)

# Entrenamiento simulado al arranque del servicio.
model = ChurnModel().train()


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
