import { Users, AlertTriangle, Inbox, Star } from "lucide-react";
import {
  getKpis, getTendencia, getFricciones, getCumplimiento, getHeatmap,
} from "@/lib/data";
import { DashboardCharts } from "@/components/dashboard/charts";

export const dynamic = "force-dynamic";

function Kpi({ icon: Icon, label, value, hint, tone }: {
  icon: typeof Users; label: string; value: string; hint?: string;
  tone?: "default" | "warn" | "alert";
}) {
  const toneCls =
    tone === "alert" ? "text-rose-300" : tone === "warn" ? "text-gold" : "text-primary";
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
        <Icon className={`size-4 ${toneCls}`} />
      </div>
      <p className="mt-3 font-mono text-3xl font-semibold tracking-tight text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default async function DashboardPage() {
  const [kpis, tendencia, fricciones, cumplimiento, heatmap] = await Promise.all([
    getKpis(), getTendencia(), getFricciones(), getCumplimiento(), getHeatmap(),
  ]);

  // Pivot tendencia: una fila por día, una serie por sede.
  const dias = [...new Set(tendencia.map((r) => r.dia))].filter(Boolean).sort() as string[];
  const tendenciaData = dias.map((dia) => {
    const row: Record<string, string | number> = {
      dia: new Date(dia).toLocaleDateString("es-VE", { day: "2-digit", month: "short" }),
    };
    for (const r of tendencia.filter((t) => t.dia === dia)) {
      if (r.sede) row[r.sede] = r.indice_sentimiento ?? 0;
    }
    return row;
  });

  const cumplimientoData = cumplimiento
    ? [
        { name: "Al día", value: cumplimiento.al_dia ?? 0 },
        { name: "Por vencer", value: cumplimiento.por_vencer ?? 0 },
        { name: "Vencidas", value: cumplimiento.vencidas ?? 0 },
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Inteligencia ejecutiva</p>
        <h2 className="mt-1 font-display text-2xl">Panel estratégico COBECA</h2>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={Users} label="Colaboradores" value={String(kpis?.total_empleados ?? "—")} hint="Plantilla activa" />
        <Kpi icon={AlertTriangle} label="Riesgo de fuga alto" value={String(kpis?.riesgo_alto ?? "—")} hint="Requieren atención" tone="alert" />
        <Kpi icon={Inbox} label="Casos abiertos" value={String(kpis?.casos_abiertos ?? "—")} hint="En cola operativa" tone="warn" />
        <Kpi icon={Star} label="CSAT promedio" value={kpis?.csat_promedio ? `${kpis.csat_promedio}/5` : "—"} hint="Cierre de tickets" />
      </div>

      <DashboardCharts
        tendencia={tendenciaData}
        fricciones={fricciones.map((f) => ({ friccion: f.friccion ?? "", total: f.total ?? 0 }))}
        cumplimiento={cumplimientoData}
        heatmap={heatmap.map((h) => ({ dia_semana: h.dia_semana ?? 0, turno: h.turno ?? "", consultas: h.consultas ?? 0 }))}
      />
    </div>
  );
}
