"""Genera notebook/analisis_churn.ipynb de forma reproducible (nbformat).

Ejecutar desde backend-analytics/:  .venv\\Scripts\\python notebook\\_build.py
Luego:  .venv\\Scripts\\jupyter nbconvert --to notebook --execute --inplace notebook/analisis_churn.ipynb
"""
import nbformat as nbf

nb = nbf.v4.new_notebook()
md = nbf.v4.new_markdown_cell
code = nbf.v4.new_code_cell

cells = [
    md(
        "# 🧠 Nexus COBECA — Análisis de Riesgo de Fuga de Talento\n"
        "\n"
        "**Reto 3 · Centralización del poder de los datos**\n"
        "\n"
        "El grupo **COBECA** y su red de **Farmacias SAAS** tienen una fuerza laboral masiva y "
        "dispersa (corporativo, centros de distribución y farmacias 24h con turnos rotativos). "
        "La rotación de personal crítico —especialmente **farmacéuticos regentes**— amenaza la "
        "continuidad operativa y el cumplimiento sanitario.\n"
        "\n"
        "**Objetivo:** entrenar un modelo de *Employee Churn* que estime el riesgo de fuga a partir de "
        "variables operativas (antigüedad, satisfacción, salario relativo al rol, turno, sede) y "
        "explique qué factores lo impulsan, para que RRHH actúe **antes** de perder al colaborador."
    ),
    code(
        "import sys; sys.path.append('..')\n"
        "import numpy as np\n"
        "import pandas as pd\n"
        "import matplotlib.pyplot as plt\n"
        "import seaborn as sns\n"
        "%matplotlib inline\n"
        "sns.set_theme(style='whitegrid')\n"
        "from app.data import make_dataset\n"
        "from app.features import FEATURE_NAMES\n"
        "\n"
        "df = make_dataset()\n"
        "print('Registros:', len(df))\n"
        "df.head()"
    ),
    code(
        "# Resumen estadístico y tasa de fuga global\n"
        "display(df[['antiguedad_meses','satisfaccion_laboral','salario','dias_vacaciones_disponibles']].describe())\n"
        "print('Tasa de fuga global:', round(df.fuga.mean(), 3))"
    ),
    md(
        "## 1. Análisis exploratorio (EDA)\n"
        "Buscamos diferencias de riesgo por **sede** y **turno**, y la relación de las variables con la fuga."
    ),
    code(
        "fig, axes = plt.subplots(1, 2, figsize=(13, 4))\n"
        "sns.histplot(df.satisfaccion_laboral, bins=10, ax=axes[0], color='#10B981')\n"
        "axes[0].set_title('Distribución de satisfacción laboral')\n"
        "(df.groupby('sede').fuga.mean().sort_values()\n"
        "   .plot(kind='barh', ax=axes[1], color='#00529B'))\n"
        "axes[1].set_title('Tasa de fuga por tipo de sede')\n"
        "axes[1].set_xlabel('Proporción de fuga')\n"
        "plt.tight_layout(); plt.show()"
    ),
    code(
        "fig, axes = plt.subplots(1, 2, figsize=(13, 4))\n"
        "(df.groupby('turno').fuga.mean().sort_values()\n"
        "   .plot(kind='bar', ax=axes[0], color='#D4A24E'))\n"
        "axes[0].set_title('Tasa de fuga por turno'); axes[0].set_ylabel('Proporción de fuga')\n"
        "corr = df[FEATURE_NAMES + ['fuga']].corr()\n"
        "sns.heatmap(corr, cmap='RdYlGn', center=0, ax=axes[1], cbar_kws={'shrink':.7})\n"
        "axes[1].set_title('Correlación de variables con la fuga')\n"
        "plt.tight_layout(); plt.show()"
    ),
    md(
        "**Lectura:** las **Farmacias SAAS** y los **turnos rotativos/nocturnos** concentran mayor riesgo, "
        "y la **satisfacción** y el **salario relativo al rol** correlacionan negativamente con la fuga. "
        "Coincide con la hipótesis de negocio de COBECA."
    ),
    md("## 2. Entrenamiento del modelo (RandomForest)"),
    code(
        "from sklearn.ensemble import RandomForestClassifier\n"
        "from sklearn.model_selection import train_test_split\n"
        "from sklearn.metrics import accuracy_score, confusion_matrix, classification_report\n"
        "\n"
        "X, y = df[FEATURE_NAMES], df['fuga']\n"
        "X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)\n"
        "clf = RandomForestClassifier(n_estimators=200, max_depth=8, random_state=42).fit(X_tr, y_tr)\n"
        "pred = clf.predict(X_te)\n"
        "print('Accuracy:', round(accuracy_score(y_te, pred), 4))\n"
        "print(classification_report(y_te, pred, target_names=['Permanece', 'Fuga']))"
    ),
    code(
        "cm = confusion_matrix(y_te, pred)\n"
        "sns.heatmap(cm, annot=True, fmt='d', cmap='Greens',\n"
        "            xticklabels=['Permanece','Fuga'], yticklabels=['Permanece','Fuga'])\n"
        "plt.title('Matriz de confusión'); plt.xlabel('Predicho'); plt.ylabel('Real'); plt.show()"
    ),
    md("## 3. ¿Qué impulsa la fuga? (Importancia de variables)"),
    code(
        "imp = pd.Series(clf.feature_importances_, index=FEATURE_NAMES).sort_values()\n"
        "ax = imp.plot(kind='barh', figsize=(8, 4), color='#10B981')\n"
        "ax.set_title('Importancia de variables en la predicción de fuga')\n"
        "plt.tight_layout(); plt.show()\n"
        "imp.sort_values(ascending=False)"
    ),
    md(
        "## 4. Conclusiones y recomendaciones para COBECA\n"
        "\n"
        "- La **satisfacción laboral**, el **salario relativo al rol** y la **antigüedad** son los "
        "predictores dominantes del riesgo de fuga.\n"
        "- El personal de **Farmacias SAAS** con **turnos rotativos/nocturnos** y **pocas vacaciones "
        "disponibles** presenta el mayor riesgo combinado.\n"
        "- **Acción recomendada:** programa de retención focalizado en regentes y cajeros de Farmacias "
        "SAAS (revisión salarial, rotación de turnos más justa, uso de vacaciones), priorizado por el "
        "`score_fuga_predictivo` que expone el servicio FastAPI hacia el dashboard de Nexus.\n"
        "- Este modelo se sirve en tiempo real vía `POST /predict-risk`, alimentando el **Dashboard de "
        "Inteligencia Ejecutiva** del producto."
    ),
]

nb.cells = cells
nb.metadata = {
    "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
    "language_info": {"name": "python"},
}

import os
out = os.path.join(os.path.dirname(__file__), "analisis_churn.ipynb")
nbf.write(nb, out)
print("Notebook escrito en:", out)
