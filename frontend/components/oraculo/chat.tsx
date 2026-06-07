"use client";

import { useRef, useState } from "react";
import { Send, Sparkles, Database, BookOpen, MessageCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Empleado } from "@/lib/types";

type Ruta = "SQL" | "RAG" | "General";
interface Msg {
  role: "user" | "oraculo";
  text: string;
  ruta?: Ruta;
  fuente?: string | null;
}

const SUGERENCIAS = [
  "¿Cuántos días de vacaciones tengo?",
  "¿Cuál es el protocolo de cadena de frío?",
  "¿Cuándo vence mi credencial?",
  "¿Cómo activo el seguro HCM?",
];

const RUTA_META: Record<Ruta, { label: string; icon: typeof Database; cls: string }> = {
  SQL: { label: "Dato exacto · SQL", icon: Database, cls: "text-primary border-primary/30 bg-primary/10" },
  RAG: { label: "Política · RAG", icon: BookOpen, cls: "text-cobalt border-cobalt/30 bg-cobalt/10" },
  General: { label: "General", icon: MessageCircle, cls: "text-muted-foreground border-border bg-muted/40" },
};

/** Renderiza **negritas** sin dependencias de markdown. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? <strong key={i} className="font-semibold text-foreground">{part}</strong> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

export function Chat({ empleados }: { empleados: Empleado[] }) {
  const [empleadoId, setEmpleadoId] = useState<number | undefined>(empleados[0]?.id);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const empleado = empleados.find((e) => e.id === empleadoId);

  async function send(pregunta: string) {
    if (!pregunta.trim() || loading) return;
    setMessages((m) => [...m, { role: "user", text: pregunta }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/oraculo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pregunta, empleadoId, canal: "Web Chat" }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        { role: "oraculo", text: data.respuesta ?? "…", ruta: data.ruta, fuente: data.fuente_manual_citada },
      ]);
    } catch {
      setMessages((m) => [...m, { role: "oraculo", text: "Hubo un problema al consultar. Intenta de nuevo." }]);
    } finally {
      setLoading(false);
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: 1e9, behavior: "smooth" }));
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-7rem)] max-w-3xl flex-col">
      {/* selector de empleado */}
      <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border bg-card/60 px-4 py-2.5">
        <span className="text-xs text-muted-foreground">Consultando como</span>
        <select
          value={empleadoId}
          onChange={(e) => setEmpleadoId(Number(e.target.value))}
          className="max-w-[70%] truncate rounded-lg border bg-background px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
        >
          {empleados.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre} — {e.rol}, {e.sucursal}
            </option>
          ))}
        </select>
      </div>

      {/* mensajes */}
      <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25">
              <Sparkles className="size-7" />
            </span>
            <h2 className="mt-5 font-display text-3xl tracking-tight">
              Hola{empleado ? `, ${empleado.nombre.split(" ")[0]}` : ""}.
            </h2>
            <p className="mt-2 max-w-md text-muted-foreground">
              Soy el Oráculo de COBECA. Pregúntame por tus datos o por las
              políticas de la empresa. Respondo al instante, 24/7.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              {SUGERENCIAS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border bg-card px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end gap-3">
              <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary/15 px-4 py-2.5 text-sm leading-relaxed text-foreground">
                {m.text}
              </div>
              <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
                <User className="size-4" />
              </span>
            </div>
          ) : (
            <div key={i} className="flex gap-3">
              <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-primary/15 text-primary ring-1 ring-primary/25">
                <Sparkles className="size-4" />
              </span>
              <div className="max-w-[85%] space-y-2">
                <div className="rounded-2xl rounded-tl-sm border bg-card px-4 py-3 text-sm leading-relaxed text-foreground/90">
                  <RichText text={m.text} />
                </div>
                <div className="flex flex-wrap items-center gap-2 pl-1">
                  {m.ruta && (
                    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.7rem]", RUTA_META[m.ruta].cls)}>
                      {(() => {
                        const Icon = RUTA_META[m.ruta].icon;
                        return <Icon className="size-3" />;
                      })()}
                      {RUTA_META[m.ruta].label}
                    </span>
                  )}
                  {m.fuente && (
                    <span className="text-[0.7rem] text-muted-foreground">📎 {m.fuente}</span>
                  )}
                </div>
              </div>
            </div>
          ),
        )}

        {loading && (
          <div className="flex gap-3">
            <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-primary/15 text-primary ring-1 ring-primary/25">
              <Sparkles className="size-4 animate-pulse" />
            </span>
            <div className="rounded-2xl rounded-tl-sm border bg-card px-4 py-3">
              <span className="flex gap-1">
                <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                <span className="size-2 animate-bounce rounded-full bg-muted-foreground" />
              </span>
            </div>
          </div>
        )}
      </div>

      {/* input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-4 flex items-center gap-2 rounded-2xl border bg-card p-2 focus-within:ring-2 focus-within:ring-ring"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu consulta…"
          className="flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  );
}
