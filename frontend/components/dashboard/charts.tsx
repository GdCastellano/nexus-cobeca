"use client";

import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, PieChart, Pie, Cell,
} from "recharts";

const C = {
  emerald: "#10b981",
  cobalt: "#4f8ef7",
  gold: "#d4a24e",
  red: "#ef6f6f",
  grid: "rgba(255,255,255,0.06)",
  axis: "#8b857c",
};

const tooltipStyle = {
  background: "#1c1a16",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10,
  fontSize: 12,
  color: "#f5f2ec",
};

export function TendenciaChart({ data }: { data: Record<string, string | number>[] }) {
  return (
    <>
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid stroke={C.grid} vertical={false} />
          <XAxis dataKey="dia" stroke={C.axis} fontSize={11} tickLine={false} axisLine={false} />
          <YAxis stroke={C.axis} fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
          <Tooltip contentStyle={tooltipStyle} />
          <Line type="monotone" dataKey="Farmacia SAAS" stroke={C.emerald} strokeWidth={2} dot={false} connectNulls />
          <Line type="monotone" dataKey="Centro de Distribución" stroke={C.cobalt} strokeWidth={2} dot={false} connectNulls />
          <Line type="monotone" dataKey="Corporativo" stroke={C.gold} strokeWidth={2} dot={false} connectNulls />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-2 flex flex-wrap gap-4 font-mono text-[0.7rem] uppercase tracking-wider text-muted-foreground">
        <span className="flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: C.emerald }} />Farmacia SAAS</span>
        <span className="flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: C.cobalt }} />CEDI</span>
        <span className="flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: C.gold }} />Corporativo</span>
      </div>
    </>
  );
}

export function FriccionesChart({ data }: { data: { friccion: string; total: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 30, bottom: 0 }}>
        <CartesianGrid stroke={C.grid} horizontal={false} />
        <XAxis type="number" stroke={C.axis} fontSize={11} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="friccion" stroke={C.axis} fontSize={11} width={90} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey="total" fill={C.emerald} radius={[0, 4, 4, 0]} barSize={15} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CumplimientoChart({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((a, b) => a + b.value, 0) || 1;
  const alDia = data.find((c) => c.name === "Al día")?.value ?? 0;
  const pct = Math.round((alDia / total) * 100);
  const colors = [C.emerald, C.gold, C.red];
  return (
    <>
      <div className="relative">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={66} outerRadius={96} paddingAngle={3} stroke="none">
              {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl text-foreground">{pct}%</span>
          <span className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">al día</span>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-4 font-mono text-[0.7rem] uppercase tracking-wider text-muted-foreground">
        {data.map((c, i) => (
          <span key={c.name} className="flex items-center gap-1.5">
            <i className="size-2 rounded-full" style={{ background: colors[i] }} />{c.name} ({c.value})
          </span>
        ))}
      </div>
    </>
  );
}
