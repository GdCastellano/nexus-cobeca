"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { CasoConEmpleado, AccionCaso } from "@/lib/types";

type Caso = CasoConEmpleado & { acciones_caso: AccionCaso[] };

const ESTADO_CLS: Record<string, string> = {
  Nuevo: "border-border bg-muted/40 text-muted-foreground",
  "En Análisis": "border-cobalt/30 bg-cobalt/10 text-cobalt",
  "En Seguimiento": "border-gold/30 bg-gold/10 text-gold",
  Resuelto: "border-primary/30 bg-primary/10 text-primary",
  Verificado: "border-primary/40 bg-primary/15 text-primary",
};

const ESTADOS = ["Todos", "Nuevo", "En Análisis", "En Seguimiento", "Resuelto", "Verificado"];

function fmtTiempo(s: number | null) {
  if (!s) return "—";
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
}

function Stars({ n }: { n: number | null }) {
  return (
    <span className="font-mono text-base leading-none">
      <span className="text-gold">{"★".repeat(n ?? 0)}</span>
      <span className="text-muted-foreground/30">{"★".repeat(5 - (n ?? 0))}</span>
    </span>
  );
}

function Hito({ n, title, children, last }: { n: number; title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className="relative flex gap-4 pb-6">
      {!last && <span className="absolute left-[15px] top-9 h-full w-px bg-border" />}
      <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full border bg-card font-mono text-xs text-primary">{n}</span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">Hito {String(n).padStart(2, "0")}</p>
        <p className="font-display text-base text-foreground">{title}</p>
        <div className="mt-1 text-sm text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}

export function HistorialView({ casos }: { casos: Caso[] }) {
  const [filtro, setFiltro] = useState("Todos");
  const [sel, setSel] = useState<Caso | null>(null);

  const filtrados = useMemo(
    () => (filtro === "Todos" ? casos : casos.filter((c) => c.estado === filtro)),
    [casos, filtro],
  );

  const accionPrincipal = sel?.acciones_caso?.find((a) => a.tipo_accion !== "Enviar Encuesta");

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">Ciclo cerrado</p>
          <h2 className="mt-1 font-display text-3xl">Historial y seguimiento</h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ESTADOS.map((e) => (
            <button key={e} onClick={() => setFiltro(e)} className={cn("rounded-full border px-3 py-1 font-mono text-[0.65rem] uppercase tracking-wider transition-colors", filtro === e ? "border-primary/40 bg-primary/10 text-foreground" : "text-muted-foreground hover:text-foreground")}>{e}</button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>ID</TableHead>
              <TableHead>Colaborador</TableHead>
              <TableHead className="hidden md:table-cell">Sede</TableHead>
              <TableHead className="hidden sm:table-cell">Canal</TableHead>
              <TableHead className="hidden lg:table-cell">Resolución</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtrados.map((c) => (
              <TableRow key={c.id} className="cursor-pointer" onClick={() => setSel(c)}>
                <TableCell className="font-mono text-xs text-muted-foreground">{c.id.slice(0, 8)}</TableCell>
                <TableCell>
                  <span className="font-medium text-foreground">{c.empleados?.nombre ?? "—"}</span>
                  <span className="block text-xs text-muted-foreground md:hidden">{c.empleados?.sucursal}</span>
                </TableCell>
                <TableCell className="hidden text-sm text-muted-foreground md:table-cell">{c.empleados?.sede}</TableCell>
                <TableCell className="hidden text-sm text-muted-foreground sm:table-cell">{c.canal_origen}</TableCell>
                <TableCell className="hidden font-mono text-xs text-muted-foreground lg:table-cell">{fmtTiempo(c.tiempo_respuesta_segundos)}</TableCell>
                <TableCell>
                  <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider", ESTADO_CLS[c.estado ?? "Nuevo"])}>{c.estado}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {filtrados.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">Sin casos en este estado.</p>}
      </div>

      <Sheet open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
          {sel && (
            <>
              <SheetHeader>
                <SheetTitle className="font-display text-2xl">Viaje del caso · {sel.id.slice(0, 8)}</SheetTitle>
                <SheetDescription>{sel.empleados?.nombre} — {sel.empleados?.rol}, {sel.empleados?.sucursal}</SheetDescription>
              </SheetHeader>

              <div className="mt-6 px-4">
                <Hito n={1} title="Origen del feedback">
                  <p className="border-l-2 border-primary/40 bg-muted/30 p-2 text-foreground/80">“{sel.pregunta_completa}”</p>
                  <p className="mt-1 font-mono text-xs">Canal: {sel.canal_origen}</p>
                </Hito>
                <Hito n={2} title="Diagnóstico de IA">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge className="rounded-full bg-primary/15 text-primary hover:bg-primary/15">{sel.topico_principal}</Badge>
                    <Badge variant="outline" className="rounded-full">{sel.analisis_sentimiento}</Badge>
                    {sel.causas_raiz?.map((t) => <Badge key={t} variant="outline" className="rounded-full text-muted-foreground">#{t}</Badge>)}
                  </div>
                  {sel.fuente_manual_citada && <p className="mt-2 font-mono text-xs">↳ {sel.fuente_manual_citada}</p>}
                </Hito>
                <Hito n={3} title="Acción ejecutada">
                  {accionPrincipal ? (
                    <p><span className="text-foreground">{accionPrincipal.tipo_accion}</span> · responsable: {accionPrincipal.responsable}</p>
                  ) : <p className="italic">Aún sin acción registrada.</p>}
                </Hito>
                <Hito n={4} title="Micro-encuesta de cierre">
                  {sel.satisfaccion_cierre ? (
                    <div className="space-y-1"><Stars n={sel.satisfaccion_cierre} />{sel.comentario_cierre && <p className="italic">“{sel.comentario_cierre}”</p>}</div>
                  ) : <p className="italic">Pendiente de cierre.</p>}
                </Hito>
                <Hito n={5} title="Recomendación de mejora continua" last>
                  {sel.recomendacion_mejora ? (
                    <p className="border-l-2 border-gold bg-gold/10 p-2 text-foreground/80">{sel.recomendacion_mejora}</p>
                  ) : <p className="italic">Se generará al cerrar el caso.</p>}
                </Hito>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
