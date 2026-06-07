FROM python:3.12-slim

WORKDIR /app

# Solo las dependencias del servicio (la analítica del notebook no va en la imagen).
RUN pip install --no-cache-dir \
    "fastapi>=0.115" "uvicorn[standard]>=0.34" "pandas>=2.2" \
    "numpy>=2.1" "scikit-learn>=1.5" "pydantic>=2.9"

COPY app ./app

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
