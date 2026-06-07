import Link from "next/link";
import { NexusMark } from "@/components/brand";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    n: "01",
    title: "Oráculo 24/7",
    body: "Chat para cada colaborador. Enrutamiento híbrido: RAG sobre los manuales y consulta SQL exacta para datos personales.",
  },
  {
    n: "02",
    title: "Riesgo de fuga",
    body: "Modelo predictivo que anticipa la rotación de personal crítico antes de que afecte la operación.",
  },
  {
    n: "03",
    title: "Cumplimiento",
    body: "Alertas proactivas de credenciales por vencer de los farmacéuticos regentes. Cero multas por descuido.",
  },
];

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -right-48 -top-48 size-[44rem] rounded-full bg-primary/10 blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-56 -left-48 size-[40rem] rounded-full bg-cobalt/10 blur-[120px]" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-6 lg:px-12">
        {/* top bar */}
        <header className="flex items-center justify-between border-b border-border/60 py-6">
          <div className="flex items-center gap-3">
            <span className="text-primary"><NexusMark className="size-7" /></span>
            <span className="font-display text-xl tracking-tight">Nexus</span>
            <span className="hidden font-mono text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground sm:inline">
              / Cobeca
            </span>
          </div>
          <Link href="/dashboard" className="font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground">
            Entrar al panel →
          </Link>
        </header>

        {/* hero — grid asimétrico */}
        <main className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[1.7fr_1fr]">
          <div>
            <p className="mb-8 font-mono text-xs uppercase tracking-[0.25em] text-primary">
              Reto 03 — Centralización del poder de los datos
            </p>
            <h1 className="font-display text-[3.4rem] leading-[0.95] tracking-tight text-foreground sm:text-7xl lg:text-[5.5rem]">
              El cerebro
              <br />
              organizacional
              <br />
              de <span className="italic text-primary">COBECA</span>.
            </h1>
            <p className="mt-10 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Una plataforma de ciclo cerrado: resuelve las dudas del empleado en
              segundos y transforma cada interacción en inteligencia predictiva
              para la directiva.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Button asChild size="lg" className="h-12 rounded-none px-7 text-base">
                <Link href="/oraculo">Abrir el Oráculo →</Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="h-12 rounded-none px-2 text-base underline-offset-8 hover:underline">
                <Link href="/dashboard">Ver inteligencia ejecutiva</Link>
              </Button>
            </div>
          </div>

          {/* rail derecho: meta editorial */}
          <aside className="hidden border-l border-border/60 pl-10 lg:block">
            <dl className="space-y-8">
              {[
                ["Colaboradores", "50+", "corporativo · CEDI · farmacias 24h"],
                ["Modelo de fuga", "~80%", "accuracy · RandomForest"],
                ["Canales", "4", "chat · gmail · farmacia · redes"],
              ].map(([k, v, d]) => (
                <div key={k}>
                  <dt className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">{k}</dt>
                  <dd className="mt-1 font-display text-4xl text-foreground">{v}</dd>
                  <dd className="text-xs text-muted-foreground">{d}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </main>

        {/* índice editorial de features */}
        <section className="grid border-t border-border/60 sm:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div
              key={f.n}
              className={cnFeature(i)}
            >
              <span className="font-display text-5xl text-primary/30">{f.n}</span>
              <h3 className="mt-5 font-display text-xl text-foreground">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </section>

        <footer className="border-t border-border/60 py-6 text-center font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
          Nexus · Inteligencia organizacional para COBECA — MVP Hackatón
        </footer>
      </div>
    </div>
  );
}

function cnFeature(i: number) {
  return [
    "py-8 sm:py-10",
    i > 0 ? "sm:border-l sm:border-border/60 sm:pl-8" : "sm:pr-8",
    i === 1 ? "sm:pl-8" : "",
  ].join(" ");
}
