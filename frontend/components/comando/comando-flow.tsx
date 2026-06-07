"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CasoConEmpleado } from "@/lib/types";

const CANAL: Record<string, string> = {
  Gmail: "text-rose-300 bg-rose-500/10 border-rose-500/20",
  "Web Chat": "text-primary bg-primary/10 border-primary/20",
  "Farmacia Física": "text-gold bg-gold/10 border-gold/20",
  "Redes Sociales": "text-cobalt bg-cobalt/10 border-cobalt/20",
};

function CanalChip({ canal }: { canal: string }) {
  const cls = CANAL[canal] ?? CANAL["Web Chat"];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-wider", cls)}>
      <i className="size-1.5 rounded-full bg-current" /> {canal}
    </span>
  );
}

function StepHeader({ step }: { step: 1 | 2 }) {
  const steps = ["Análisis", "Acción"];
  return (
    <div className="flex items-center gap-3">
      {steps.map((label, i) => {
        const n = (i + 1) as 1 | 2;
        const active = n === step;
        const done = n < step;
        return (
          <div key={label} className="flex items-center gap-3">
            <span className={cn("flex items-center gap-2 font-mono text-xs uppercase tracking-wider", active ? "text-foreground" : done ? "text-primary" : "text-muted-foreground")}>
              <span className={cn("grid size-5 place-items-center rounded-full text-[0.65rem]", active || done ? "bg-primary text-primary-foreground" : "border text-muted-foreground")}>{n}</span>
              {label}
            </span>
            {i === 0 && <span className="h-px w-6 bg-border" />}
          </div>
        );
      })}
    </div>
  );
}

const SENT_CLS: Record<string, string> = {
  Positivo: "text-primary border-primary/30 bg-primary/10",
  Neutro: "text-muted-foreground border-border bg-muted/40",
  Negativo: "text-rose-300 border-rose-500/30 bg-rose-500/10",
};

export function ComandoFlow({ casos }: { casos: CasoConEmpleado[] }) {
  const [list, setList] = useState(casos);
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [sel, setSel] = useState<CasoConEmpleado | null>(null);
  const [respuesta, setRespuesta] = useState("");
  const [sending, setSending] = useState(false);

  const topicoCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of list) m[c.topico_principal] = (m[c.topico_principal] ?? 0) + 1;
    return m;
  }, [list]);

  function abrir(c: CasoConEmpleado) {
    setSel(c);
    setRespuesta(c.respuesta_ia ?? "");
    setStep(1);
  }
  function volverCola() {
    setSel(null);
    setStep(0);
  }

  async function ejecutar(tipo_accion: string) {
    if (!sel) return;
    setSending(true);
    try {
      const res = await fetch("/api/n8n/accion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caso_id: sel.id, tipo_accion, responsable: "Gerencia RRHH", payload: { respuesta_final: respuesta, topico: sel.topico_principal } }),
      });
      const data = await res.json();
      toast.success(`${tipo_accion} ✓`, { description: data.ticket_id ? `Ticket ${data.ticket_id} · estado ${data.nuevo_estado}` : `Caso → ${data.nuevo_estado}` });
      setList((l) => l.filter((c) => c.id !== sel.id));
      volverCola();
    } catch {
      toast.error("No se pudo despachar la acción");
    } finally {
      setSending(false);
    }
  }

  // ---- Paso 0: cola ----
  if (step === 0) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-end justify-between border-b border-border/60 pb-4">
          <div>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">Paso 01 · Cola de tareas</p>
            <h2 className="mt-1 font-display text-3xl">Casos abiertos</h2>
          </div>
          <span className="font-mono text-sm text-muted-foreground">{String(list.length).padStart(2, "0")} pendientes</span>
        </div>

        {list.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border bg-card/60 py-20 text-center">
            <p className="font-display text-2xl">Bandeja al día</p>
            <p className="mt-1 text-sm text-muted-foreground">No hay casos abiertos. El ciclo está cerrado.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/60 rounded-xl border bg-card">
            {list.map((c, i) => (
              <div key={c.id} className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-accent/40">
                <span className="font-mono text-xs text-muted-foreground/50">{String(i + 1).padStart(2, "0")}</span>
                <CanalChip canal={c.canal_origen} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {c.empleados?.nombre ?? "Empleado"} <span className="text-muted-foreground">· {c.empleados?.sucursal ?? ""}</span>
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{c.pregunta_completa}</p>
                </div>
                <Badge variant="secondary" className="hidden shrink-0 rounded-full sm:inline-flex">{c.topico_principal}</Badge>
                <Button size="sm" className="shrink-0 rounded-lg" onClick={() => abrir(c)}>Analizar →</Button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (!sel) return null;
  const alertaMasiva = topicoCounts[sel.topico_principal] >= 3;

  // ---- Paso 1: análisis ----
  if (step === 1) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={volverCola}>← Cola</Button>
          <StepHeader step={1} />
        </div>

        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-display text-xl">{sel.empleados?.nombre ?? "Empleado"}</p>
              <p className="text-sm text-muted-foreground">{sel.empleados?.rol} · {sel.empleados?.sucursal}</p>
            </div>
            <CanalChip canal={sel.canal_origen} />
          </div>
          <p className="mt-5 border-l-2 border-primary/40 pl-4 font-display text-xl leading-relaxed text-foreground/90">“{sel.pregunta_completa}”</p>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">Análisis del Oráculo</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge className="rounded-full bg-primary/15 text-primary hover:bg-primary/15">{sel.topico_principal}</Badge>
            <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs", SENT_CLS[sel.analisis_sentimiento] ?? SENT_CLS.Neutro)}>{sel.analisis_sentimiento}</span>
            {sel.causas_raiz?.map((t) => <Badge key={t} variant="outline" className="rounded-full text-muted-foreground">#{t}</Badge>)}
          </div>
          {sel.fuente_manual_citada && <p className="mt-3 font-mono text-xs text-muted-foreground">↳ {sel.fuente_manual_citada}</p>}

          {alertaMasiva && (
            <div className="mt-5 border-l-2 border-gold bg-gold/10 p-4">
              <p className="font-mono text-[0.7rem] uppercase tracking-widest text-gold">⚠ Alerta de tendencia masiva en sedes</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Hay {topicoCounts[sel.topico_principal]} casos abiertos sobre <strong className="text-foreground">{sel.topico_principal}</strong>. Posible problema sistémico — considera una acción a nivel de sucursal.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button onClick={() => setStep(2)} className="rounded-lg">Continuar a acción →</Button>
        </div>
      </div>
    );
  }

  // ---- Paso 2: acción ----
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setStep(1)}>← Análisis</Button>
        <StepHeader step={2} />
      </div>

      <div className="rounded-xl border bg-card p-6">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">Respuesta sugerida por la IA</p>
        <textarea value={respuesta} onChange={(e) => setRespuesta(e.target.value)} rows={5} className="mt-3 w-full resize-none rounded-lg border bg-background p-4 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { t: "Crear Ticket", dot: "bg-cobalt", variant: "outline" as const },
          { t: "Notificar Supervisor de Sucursal", label: "Notificar Supervisor", dot: "bg-gold", variant: "outline" as const },
          { t: "Aprobar y Archivar", dot: "bg-primary-foreground", variant: "default" as const },
        ].map((a) => (
          <Button key={a.t} variant={a.variant} disabled={sending} onClick={() => ejecutar(a.t)} className="h-auto flex-col items-start gap-2 rounded-lg py-4 text-left">
            <i className={cn("size-2 rounded-full", a.dot)} />
            <span>{a.label ?? a.t}</span>
          </Button>
        ))}
      </div>
      <p className="text-center font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
        Acciones despachadas vía n8n (mock local) · registradas en el ciclo cerrado
      </p>
    </div>
  );
}
