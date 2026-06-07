import "server-only";

const BASE = process.env.ANALYTICS_URL || "http://127.0.0.1:8000";

export interface RiskInput {
  antiguedad_meses: number;
  satisfaccion_laboral: number;
  salario: number;
  rol: string;
  sede: string;
  turno?: string;
  dias_vacaciones_disponibles?: number;
  credenciales_sanitarias_al_dia?: boolean;
  fecha_vencimiento_permiso?: string | null;
}

export interface RiskOutput {
  score_fuga_predictivo: number;
  riesgo_fuga: "Bajo" | "Medio" | "Alto";
  alerta_permiso_sanitario: boolean;
  factores: { nombre: string; impacto: number }[];
}

/** Llama al motor analítico Python. Devuelve null si el servicio no responde. */
export async function predictRisk(emp: RiskInput): Promise<RiskOutput | null> {
  try {
    const res = await fetch(`${BASE}/predict-risk`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(emp),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as RiskOutput;
  } catch {
    return null;
  }
}

/** Puntúa una lista de empleados en una sola llamada. Null si el servicio falla. */
export async function predictBatch(emps: RiskInput[]): Promise<RiskOutput[] | null> {
  try {
    const res = await fetch(`${BASE}/predict-batch`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(emps),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as RiskOutput[];
  } catch {
    return null;
  }
}
