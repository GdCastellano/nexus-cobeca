import {
  getKpis, getTendencia, getFricciones, getCumplimiento, getEmpleados,
} from "@/lib/data";
import { Panel, Eyebrow } from "@/components/panel";
import { TendenciaChart, FriccionesChart, CumplimientoChart } from "@/components/dashboard/charts";
import { Simulador } from "@/components/dashboard/simulador";
import type { Empleado } from "@/lib/types";

export const dynamic = "force-dynamic";

function topFactor(e: Empleado): string {
  if (!e.credenciales_sanitarias_al_dia) return "Credencial vencida";
  if ((e.satisfaccion_laboral ?? 5) <= 3) return "Baja satisfacción";
  if (e.turno === "Rotativo") return "Turno rotativo";
  if ((e.dias_vacaciones_disponibles ?? 15) <= 4) return "Sin descanso";
  if (e.sede === "Farmacia SAAS") return "Carga Farmacia SAAS";
  if (e.antiguedad_meses < 12) return "Antigüedad baja";
  return "Perfil mixto";
}

const RIESGO_CLS: Record<string, string> = {
  Alto: "text-rose-300",
  Medio: "text-gold",
  Bajo: "text-primary",
};

function diasVenc(fecha: string | null): number | null {
  if (!fecha) return null;
  return Math.ceil((new Date(fecha).getTime() - Date.now()) / 86400000);
}

function Kpi({ label, value, hint, accent }: { label: string; value: string; hint: string; accent: string }) {
  return (
    <div className="relative rounded-xl border bg-card p-5">
      <span className="absolute left-0 top-5 h-7 w-0.5 rounded-r" style={{ background: accent }} />
      <Eyebrow>{label}</Eyebrow>
      <p className="mt-3 font-display text-5xl leading-none text-foreground">{value}</p>
      <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const [kpis, tendencia, fricciones, cumplimiento, empleados] = await Promise.all([
    getKpis(), getTendencia(), getFricciones(), getCumplimiento(), getEmpleados(),
  ]);

  const dias = [...new Set(tendencia.map((r) => r.dia))].filter(Boolean).sort() as string[];
  const tendenciaData = dias.map((dia) => {
    const row: Record<string, string | number> = {
      dia: new Date(dia).toLocaleDateString("es-VE", { day: "2-digit", month: "short" }),
    };
    for (const r of tendencia.filter((t) => t.dia === dia)) if (r.sede) row[r.sede] = r.indice_sentimiento ?? 0;
    return row;
  });

  const cumplimientoData = cumplimiento
    ? [
        { name: "Al día", value: cumplimiento.al_dia ?? 0 },
        { name: "Por vencer", value: cumplimiento.por_vencer ?? 0 },
        { name: "Vencidas", value: cumplimiento.vencidas ?? 0 },
      ]
    : [];

  const watchlist = empleados.filter((e) => e.riesgo_fuga === "Alto" || e.riesgo_fuga === "Medio").slice(0, 6);

  const credenciales = empleados
    .filter((e) => e.rol === "Farmacéutico Regente")
    .map((e) => ({ e, d: diasVenc(e.fecha_vencimiento_permiso) }))
    .filter((x) => !x.e.credenciales_sanitarias_al_dia || (x.d !== null && x.d <= 30))
    .sort((a, b) => (a.d ?? -999) - (b.d ?? -999))
    .slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <Eyebrow>Inteligencia ejecutiva</Eyebrow>
          <h2 className="mt-1 font-display text-3xl tracking-tight">Panel estratégico</h2>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Colaboradores" value={String(kpis?.total_empleados ?? "—")} hint="Plantilla activa" accent="#a8a29a" />
        <Kpi label="Riesgo de fuga alto" value={String(kpis?.riesgo_alto ?? "—")} hint="Requieren atención" accent="#ef6f6f" />
        <Kpi label="Casos abiertos" value={String(kpis?.casos_abiertos ?? "—")} hint="En cola operativa" accent="#d4a24e" />
        <Kpi label="CSAT promedio" value={kpis?.csat_promedio ? `${kpis.csat_promedio}` : "—"} hint="Cierre de tickets · sobre 5" accent="#10b981" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel label="Sentimiento · 30 días" title="Tendencia por sede">
          <TendenciaChart data={tendenciaData} />
        </Panel>
        <Panel label="Causas raíz" title="Top puntos de fricción">
          <FriccionesChart data={fricciones.map((f) => ({ friccion: f.friccion ?? "", total: f.total ?? 0 }))} />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Watchlist de fuga */}
        <Panel label="Predictivo · RandomForest" title="Watchlist de riesgo de fuga">
          <div className="divide-y divide-border/60">
            {watchlist.map((e, i) => (
              <div key={e.id} className="flex items-center gap-4 py-3">
                <span className="font-mono text-xs text-muted-foreground/50">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{e.nombre}</p>
                  <p className="truncate text-xs text-muted-foreground">{e.rol} · {e.sucursal}</p>
                </div>
                <span className="hidden font-mono text-[0.7rem] uppercase tracking-wider text-muted-foreground sm:inline">
                  {topFactor(e)}
                </span>
                <span className={`w-12 text-right font-display text-2xl ${RIESGO_CLS[e.riesgo_fuga ?? "Bajo"]}`}>
                  {Math.round(Number(e.score_fuga_predictivo))}
                </span>
              </div>
            ))}
            {watchlist.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Sin riesgos relevantes.</p>}
          </div>
        </Panel>

        {/* Cumplimiento dona */}
        <Panel label="Regentes" title="Cumplimiento sanitario">
          <CumplimientoChart data={cumplimientoData} />
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        {/* Credenciales por vencer */}
        <Panel label="Cumplimiento · acción" title="Credenciales por vencer">
          <div className="divide-y divide-border/60">
            {credenciales.map(({ e, d }) => {
              const vencida = d !== null && d < 0;
              return (
                <div key={e.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{e.nombre}</p>
                    <p className="truncate text-xs text-muted-foreground">{e.sucursal}</p>
                  </div>
                  <span className={`shrink-0 font-mono text-xs uppercase tracking-wider ${vencida ? "text-rose-300" : "text-gold"}`}>
                    {d === null ? "—" : vencida ? `vencida ${-d}d` : `en ${d}d`}
                  </span>
                </div>
              );
            })}
            {credenciales.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Todas las credenciales al día.</p>}
          </div>
        </Panel>

        {/* Simulador */}
        <Panel label="Demo en vivo" title="Simulador de predicción">
          <Simulador />
        </Panel>
      </div>
    </div>
  );
}
