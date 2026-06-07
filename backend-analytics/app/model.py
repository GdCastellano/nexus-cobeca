"""Modelo de riesgo de fuga (Employee Churn) con RandomForest + explicabilidad."""
from datetime import date

import pandas as pd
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
        X = pd.DataFrame([feats])[FEATURE_NAMES]
        score = float(self.clf.predict_proba(X)[0][1]) * 100.0

        # Factores explicables: importancia global del feature * señal local.
        importancias = dict(zip(FEATURE_NAMES, self.clf.feature_importances_))
        contribs = []
        for k in FEATURE_NAMES:
            signal = abs(feats[k]) if k != "satisfaccion_laboral" else abs(feats[k] - 5)
            contribs.append((k, float(importancias[k]) * (signal + 0.1)))
        total = sum(c for _, c in contribs) or 1.0
        factores = sorted(
            [Factor(nombre=k, impacto=round(v / total, 3)) for k, v in contribs],
            key=lambda f: f.impacto, reverse=True)[:4]

        # Alerta sanitaria: credenciales vencidas o por vencer en <= 30 días.
        alerta = False
        fv = row.get("fecha_vencimiento_permiso")
        if fv:
            d = fv if isinstance(fv, date) else date.fromisoformat(str(fv))
            alerta = 0 <= (d - date.today()).days <= 30
        if not row.get("credenciales_sanitarias_al_dia", True):
            alerta = True

        return RiskOutput(
            score_fuga_predictivo=round(score, 2), riesgo_fuga=_label(score),
            alerta_permiso_sanitario=alerta, factores=factores)
