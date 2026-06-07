import Link from "next/link";
import {
  ArrowUpRight,
  MessageSquareText,
  ShieldCheck,
  TrendingDown,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    n: "01",
    icon: MessageSquareText,
    title: "Oráculo 24/7",
    body: "Chat conversacional para cada colaborador. Enrutamiento híbrido: RAG sobre los manuales y consulta SQL exacta para datos personales.",
  },
  {
    n: "02",
    icon: TrendingDown,
    title: "Riesgo de fuga",
    body: "Modelo predictivo (RandomForest) que anticipa la rotación de personal crítico antes de que afecte la operación.",
  },
  {
    n: "03",
    icon: ShieldCheck,
    title: "Cumplimiento sanitario",
    body: "Alertas proactivas de credenciales por vencer de los farmacéuticos regentes. Cero multas por descuido.",
  },
];

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* halos decorativos */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 size-[40rem] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-52 -left-40 size-[36rem] rounded-full bg-cobalt/10 blur-3xl"
      />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-8 lg:px-10">
        {/* top bar */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
              <Sparkles className="size-5" />
            </span>
            <span className="font-display text-xl tracking-tight">Nexus</span>
            <span className="hidden text-[0.65rem] font-medium uppercase tracking-[0.22em] text-muted-foreground sm:inline">
              · COBECA
            </span>
          </div>
          <Link
            href="/dashboard"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Entrar al panel →
          </Link>
        </header>

        {/* hero */}
        <main className="flex flex-1 flex-col justify-center py-16">
          <p className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            Reto 3 · Centralización del poder de los datos
          </p>

          <h1 className="max-w-4xl font-display text-5xl leading-[1.02] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            El cerebro organizacional de{" "}
            <span className="text-primary">COBECA</span> y Farmacias SAAS.
          </h1>

          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Una plataforma de ciclo cerrado: resuelve las dudas del empleado en
            segundos y transforma cada interacción en inteligencia predictiva
            para la directiva. De datos aislados a continuidad del negocio.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Button asChild size="lg" className="h-12 rounded-xl px-6 text-base">
              <Link href="/oraculo">
                Abrir el Oráculo
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-xl px-6 text-base"
            >
              <Link href="/dashboard">Ver inteligencia ejecutiva</Link>
            </Button>
          </div>
        </main>

        {/* features — índice editorial */}
        <section className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.n} className="bg-card p-6 transition-colors hover:bg-card/60">
                <div className="flex items-center justify-between">
                  <Icon className="size-5 text-primary" />
                  <span className="font-mono text-xs text-muted-foreground">{f.n}</span>
                </div>
                <h3 className="mt-4 font-display text-lg text-foreground">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.body}
                </p>
              </div>
            );
          })}
        </section>

        <footer className="mt-8 text-center text-xs text-muted-foreground">
          Nexus · Inteligencia organizacional para COBECA — MVP Hackatón
        </footer>
      </div>
    </div>
  );
}
