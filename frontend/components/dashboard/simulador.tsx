"use client";

import { useEffect, useState, useCallback } from "react";

const FACTOR_LABEL: Record<string, string> = {
  satisfaccion_laboral: "Satisfacción",
  antiguedad_meses: "Antigüedad",
  salario_relativo_rol: "Salario relativo",
  turno_rotativo: "Turno rotativo",
  turno_nocturno: "Turno nocturno",
  es_farmacia_saas: "Farmacia SAAS",
  vacaciones_bajas: "Sin descanso",
  credenciales_vencidas: "Credenciales",
};

interface Out {
  score_fuga_predictivo: number;
  riesgo_fuga: "Bajo" | "Medio" | "Alto";
  factores: { nombre: string; impacto: number }[];
}

const RIESGO_COLOR: Record<string, string> = {
  Bajo: "text-primary",
  Medio: "text-gold",
  Alto: "text-rose-300",
};

function Field({ label, children, value }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
        {label} <span className="text-foreground">{value}</span>
      </span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

export function Simulador() {
  const [satisfaccion, setSat] = useState(5);
  const [salario, setSalario] = useState(500);
  const [antiguedad, setAntig] = useState(24);
  const [turno, setTurno] = useState("Diurno");
  const [sede, setSede] = useState("Farmacia SAAS");
  const [out, setOut] = useState<Out | null>(null);
  const [loading, setLoading] = useState(false);

  const calc = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          antiguedad_meses: antiguedad, satisfaccion_laboral: satisfaccion,
          salario, rol: "Cajero", sede, turno, dias_vacaciones_disponibles: 8,
          credenciales_sanitarias_al_dia: true,
        }),
      });
      setOut(res.ok ? await res.json() : null);
    } catch {
      setOut(null);
    } finally {
      setLoading(false);
    }
  }, [antiguedad, satisfaccion, salario, sede, turno]);

  useEffect(() => {
    const t = setTimeout(calc, 250);
    return () => clearTimeout(t);
  }, [calc]);

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="space-y-4">
        <Field label="Satisfacción" value={`${satisfaccion}/10`}>
          <input type="range" min={1} max={10} value={satisfaccion} onChange={(e) => setSat(+e.target.value)} className="nx-range" />
        </Field>
        <Field label="Salario" value={`Bs. ${salario}`}>
          <input type="range" min={250} max={1200} step={10} value={salario} onChange={(e) => setSalario(+e.target.value)} className="nx-range" />
        </Field>
        <Field label="Antigüedad" value={`${antiguedad} m`}>
          <input type="range" min={1} max={120} value={antiguedad} onChange={(e) => setAntig(+e.target.value)} className="nx-range" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">Turno</span>
            <select value={turno} onChange={(e) => setTurno(e.target.value)} className="mt-2 w-full rounded-lg border bg-background px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring">
              <option>Diurno</option><option>Nocturno</option><option>Rotativo</option>
            </select>
          </label>
          <label className="block">
            <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">Sede</span>
            <select value={sede} onChange={(e) => setSede(e.target.value)} className="mt-2 w-full rounded-lg border bg-background px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring">
              <option>Farmacia SAAS</option><option>Centro de Distribución</option><option>Corporativo</option>
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-col justify-center border-l border-border/60 pl-6">
        <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
          Riesgo de fuga estimado
        </span>
        <div className="mt-1 flex items-end gap-3">
          <span className={`font-display text-6xl leading-none ${out ? RIESGO_COLOR[out.riesgo_fuga] : "text-muted-foreground"} ${loading ? "opacity-50" : ""}`}>
            {out ? Math.round(out.score_fuga_predictivo) : "—"}
          </span>
          <span className="mb-2 font-mono text-sm text-muted-foreground">/ 100</span>
        </div>
        <span className={`mt-1 font-display text-xl ${out ? RIESGO_COLOR[out.riesgo_fuga] : ""}`}>
          {out?.riesgo_fuga ?? (loading ? "calculando…" : "sin datos")}
        </span>

        {out && (
          <div className="mt-5 space-y-2">
            <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">Factores</span>
            {out.factores.slice(0, 3).map((f) => (
              <div key={f.nombre}>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{FACTOR_LABEL[f.nombre] ?? f.nombre}</span>
                  <span className="font-mono">{Math.round(f.impacto * 100)}%</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, f.impacto * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 font-mono text-[0.6rem] uppercase tracking-widest text-muted-foreground/70">
          En vivo · modelo RandomForest (Python)
        </p>
      </div>
    </div>
  );
}
