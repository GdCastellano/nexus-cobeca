"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Mail, MessageCircle, Store, Share2, ArrowRight, ArrowLeft,
  TriangleAlert, Ticket, BellRing, CheckCheck, Inbox,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CasoConEmpleado } from "@/lib/types";

const CANAL = {
  Gmail: { icon: Mail, cls: "text-rose-300 bg-rose-500/10 border-rose-500/20" },
  "Web Chat": { icon: MessageCircle, cls: "text-primary bg-primary/10 border-primary/20" },
  "Farmacia Física": { icon: Store, cls: "text-gold bg-gold/10 border-gold/20" },
  "Redes Sociales": { icon: Share2, cls: "text-cobalt bg-cobalt/10 border-cobalt/20" },
} as const;

function CanalChip({ canal }: { canal: string }) {
  const meta = CANAL[canal as keyof typeof CANAL] ?? CANAL["Web Chat"];
  const Icon = meta.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs", meta.cls)}>
      <Icon className="size-3.5" /> {canal}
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
            <span
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1 text-sm",
                active ? "border-primary/40 bg-primary/10 text-foreground"
                  : done ? "border-primary/30 text-primary" : "border-border text-muted-foreground",
              )}
            >
              <span className={cn("grid size-5 place-items-center rounded-full text-xs",
                active || done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                {n}
              </span>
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
        body: JSON.stringify({
          caso_id: sel.id,
          tipo_accion,
          responsable: "Gerencia RRHH",
          payload: { respuesta_final: respuesta, topico: sel.topico_principal },
        }),
      });
      const data = await res.json();
      toast.success(`${tipo_accion} ✓`, {
        description: data.ticket_id ? `Ticket ${data.ticket_id} · estado ${data.nuevo_estado}` : `Caso → ${data.nuevo_estado}`,
      });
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
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Paso 1 · Cola de tareas</p>
            <h2 className="mt-1 font-display text-2xl">Casos abiertos</h2>
          </div>
          <Badge variant="outline" className="rounded-full">{list.length} pendientes</Badge>
        </div>

        {list.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border bg-card/60 py-20 text-center">
            <Inbox className="size-10 text-muted-foreground" />
            <p className="mt-3 font-display text-lg">Bandeja al día</p>
            <p className="text-sm text-muted-foreground">No hay casos abiertos. El ciclo está cerrado.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {list.map((c) => (
              <div key={c.id} className="group flex items-center gap-4 rounded-xl border bg-card px-4 py-3 transition-colors hover:border-primary/30">
                <CanalChip canal={c.canal_origen} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {c.empleados?.nombre ?? "Empleado"} · <span className="text-muted-foreground">{c.empleados?.sucursal ?? ""}</span>
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{c.pregunta_completa}</p>
                </div>
                <Badge variant="secondary" className="hidden shrink-0 rounded-full sm:inline-flex">{c.topico_principal}</Badge>
                <Button size="sm" className="shrink-0 rounded-lg" onClick={() => abrir(c)}>
                  Analizar y Actuar <ArrowRight className="size-4" />
                </Button>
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
          <Button variant="ghost" size="sm" onClick={volverCola}><ArrowLeft className="size-4" /> Cola</Button>
          <StepHeader step={1} />
        </div>

        <div className="rounded-2xl border bg-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-display text-lg">{sel.empleados?.nombre ?? "Empleado"}</p>
              <p className="text-sm text-muted-foreground">
                {sel.empleados?.rol} · {sel.empleados?.sucursal}
              </p>
            </div>
            <CanalChip canal={sel.canal_origen} />
          </div>
          <p className="mt-5 border-l-2 border-primary/40 pl-4 text-base leading-relaxed text-foreground/90">
            “{sel.pregunta_completa}”
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-6">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Análisis del Oráculo</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge className="rounded-full bg-primary/15 text-primary hover:bg-primary/15">{sel.topico_principal}</Badge>
            <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs", SENT_CLS[sel.analisis_sentimiento] ?? SENT_CLS.Neutro)}>
              {sel.analisis_sentimiento}
            </span>
            {sel.causas_raiz?.map((t) => (
              <Badge key={t} variant="outline" className="rounded-full text-muted-foreground">#{t}</Badge>
            ))}
          </div>
          {sel.fuente_manual_citada && (
            <p className="mt-3 text-sm text-muted-foreground">📎 Fuente: {sel.fuente_manual_citada}</p>
          )}

          {alertaMasiva && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-gold/30 bg-gold/10 p-4">
              <TriangleAlert className="mt-0.5 size-5 text-gold" />
              <div>
                <p className="text-sm font-medium text-gold">Alerta de tendencia masiva en sedes</p>
                <p className="text-sm text-muted-foreground">
                  Hay {topicoCounts[sel.topico_principal]} casos abiertos sobre <strong>{sel.topico_principal}</strong>. Posible problema sistémico — considera una acción a nivel de sucursal.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button onClick={() => setStep(2)} className="rounded-xl">Continuar a acción <ArrowRight className="size-4" /></Button>
        </div>
      </div>
    );
  }

  // ---- Paso 2: acción ----
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => setStep(1)}><ArrowLeft className="size-4" /> Análisis</Button>
        <StepHeader step={2} />
      </div>

      <div className="rounded-2xl border bg-card p-6">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Respuesta sugerida por la IA</p>
        <textarea
          value={respuesta}
          onChange={(e) => setRespuesta(e.target.value)}
          rows={5}
          className="mt-3 w-full resize-none rounded-xl border bg-background p-4 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Button variant="outline" disabled={sending} onClick={() => ejecutar("Crear Ticket")} className="h-auto flex-col gap-2 rounded-xl py-4">
          <Ticket className="size-5 text-cobalt" /> Crear Ticket
        </Button>
        <Button variant="outline" disabled={sending} onClick={() => ejecutar("Notificar Supervisor de Sucursal")} className="h-auto flex-col gap-2 rounded-xl py-4">
          <BellRing className="size-5 text-gold" /> Notificar Supervisor
        </Button>
        <Button disabled={sending} onClick={() => ejecutar("Aprobar y Archivar")} className="h-auto flex-col gap-2 rounded-xl py-4">
          <CheckCheck className="size-5" /> Aprobar y Archivar
        </Button>
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Las acciones se despachan vía n8n (mock local) y registran el caso en el ciclo cerrado.
      </p>
    </div>
  );
}
