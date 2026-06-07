"use client";

import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, PieChart, Pie, Cell,
} from "recharts";

const C = {
  emerald: "#10b981",
  cobalt: "#4f8ef7",
  gold: "#d4a24e",
  neutral: "#a8a29a",
  red: "#ef6f6f",
  grid: "rgba(255,255,255,0.06)",
  axis: "#8b857c",
};

const tooltipStyle = {
  background: "#1c1a16",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 12,
  fontSize: 12,
  color: "#f5f2ec",
};

function Card({ title, subtitle, children }: {
  title: string; subtitle?: string; children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="mb-4">
        <h3 className="font-display text-lg text-foreground">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

const DOW = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const TURNOS = ["Diurno", "Nocturno", "Rotativo"];

export function DashboardCharts({ tendencia, fricciones, cumplimiento, heatmap }: {
  tendencia: Record<string, string | number>[];
  fricciones: { friccion: string; total: number }[];
  cumplimiento: { name: string; value: number }[];
  heatmap: { dia_semana: number; turno: string; consultas: number }[];
}) {
  const totalRegentes = cumplimiento.reduce((a, b) => a + b.value, 0) || 1;
  const alDia = cumplimiento.find((c) => c.name === "Al día")?.value ?? 0;
  const pctCumplimiento = Math.round((alDia / totalRegentes) * 100);
  const pieColors = [C.emerald, C.gold, C.red];

  const hmMap = new Map(heatmap.map((h) => [`${h.turno}-${h.dia_semana}`, h.consultas]));
  const hmMax = Math.max(1, ...heatmap.map((h) => h.consultas));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Widget 1: tendencia */}
      <Card title="Tendencia de sentimiento" subtitle="Índice por tipo de sede · últimos 30 días">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={tendencia} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid stroke={C.grid} vertical={false} />
            <XAxis dataKey="dia" stroke={C.axis} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke={C.axis} fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="Farmacia SAAS" stroke={C.emerald} strokeWidth={2} dot={false} connectNulls />
            <Line type="monotone" dataKey="Centro de Distribución" stroke={C.cobalt} strokeWidth={2} dot={false} connectNulls />
            <Line type="monotone" dataKey="Corporativo" stroke={C.gold} strokeWidth={2} dot={false} connectNulls />
          </LineChart>
        </ResponsiveContainer>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: C.emerald }} />Farmacia SAAS</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: C.cobalt }} />CEDI</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: C.gold }} />Corporativo</span>
        </div>
      </Card>

      {/* Widget 2: fricciones */}
      <Card title="Top puntos de fricción" subtitle="Causas raíz más frecuentes">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={fricciones} layout="vertical" margin={{ top: 0, right: 16, left: 30, bottom: 0 }}>
            <CartesianGrid stroke={C.grid} horizontal={false} />
            <XAxis type="number" stroke={C.axis} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="friccion" stroke={C.axis} fontSize={11} width={90} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
            <Bar dataKey="total" fill={C.emerald} radius={[0, 6, 6, 0]} barSize={16} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Widget 3: cumplimiento */}
      <Card title="Cumplimiento sanitario" subtitle="Credenciales de farmacéuticos regentes">
        <div className="relative">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={cumplimiento} dataKey="value" nameKey="name" innerRadius={70} outerRadius={100} paddingAngle={3} stroke="none">
                {cumplimiento.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-3xl font-semibold text-foreground">{pctCumplimiento}%</span>
            <span className="text-xs text-muted-foreground">al día</span>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-muted-foreground">
          {cumplimiento.map((c, i) => (
            <span key={c.name} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: pieColors[i] }} />{c.name} ({c.value})
            </span>
          ))}
        </div>
      </Card>

      {/* Widget 4: heatmap */}
      <Card title="Densidad de consultas" subtitle="Por día de la semana y turno">
        <div className="space-y-2">
          <div className="grid grid-cols-[4.5rem_repeat(7,1fr)] gap-1 text-center text-[0.65rem] text-muted-foreground">
            <span />
            {DOW.map((d) => <span key={d}>{d}</span>)}
          </div>
          {TURNOS.map((turno) => (
            <div key={turno} className="grid grid-cols-[4.5rem_repeat(7,1fr)] gap-1">
              <span className="self-center text-right text-[0.7rem] text-muted-foreground">{turno}</span>
              {DOW.map((_, dia) => {
                const v = hmMap.get(`${turno}-${dia}`) ?? 0;
                const intensity = v / hmMax;
                return (
                  <div
                    key={dia}
                    className="grid aspect-square place-items-center rounded-md text-[0.65rem] font-mono"
                    style={{
                      background: v ? `color-mix(in oklab, ${C.emerald} ${Math.round(20 + intensity * 80)}%, transparent)` : "rgba(255,255,255,0.03)",
                      color: intensity > 0.5 ? "#0e0d0b" : "#a8a29a",
                    }}
                    title={`${turno} · ${DOW[dia]}: ${v} consultas`}
                  >
                    {v || ""}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
