"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { NexusMark } from "@/components/brand";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";

const NAV = [
  { n: "01", href: "/oraculo", label: "Oráculo", desc: "Chat 24/7" },
  { n: "02", href: "/comando", label: "Comando", desc: "Cola operativa" },
  { n: "03", href: "/historial", label: "Historial", desc: "Ciclo cerrado" },
  { n: "04", href: "/dashboard", label: "Dashboard", desc: "Inteligencia" },
];

const TITLES: Record<string, string> = {
  "/oraculo": "Oráculo",
  "/comando": "Centro de Comando Operativo",
  "/historial": "Historial y Seguimiento",
  "/dashboard": "Inteligencia Ejecutiva",
};

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="text-primary">
        <NexusMark className="size-7" />
      </span>
      <span className="leading-none">
        <span className="font-display block text-xl tracking-tight text-foreground">Nexus</span>
        <span className="mt-1 block text-[0.6rem] font-medium uppercase tracking-[0.3em] text-muted-foreground">
          Cobeca
        </span>
      </span>
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col">
      {NAV.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-baseline gap-3 border-t border-border/70 py-4 transition-colors",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "font-mono text-[0.7rem] tabular-nums transition-colors",
                active ? "text-primary" : "text-muted-foreground/50 group-hover:text-primary",
              )}
            >
              {item.n}
            </span>
            <span className="flex-1">
              <span className="flex items-center gap-2">
                <span className="font-display text-lg leading-none">{item.label}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground/70">{item.desc}</span>
            </span>
          </Link>
        );
      })}
      <span className="border-t border-border/70" />
    </nav>
  );
}

function SidebarInner({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-8 p-5">
      <div className="pt-1">
        <Brand />
      </div>
      <NavLinks onNavigate={onNavigate} />
      <div className="mt-auto">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
          Sesión
        </p>
        <p className="mt-2 font-display text-lg leading-tight text-foreground">Gerencia RRHH</p>
        <p className="text-xs text-muted-foreground">Farmacias SAAS · Región Centro</p>
      </div>
    </div>
  );
}

function MenuGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const title = TITLES[pathname] ?? "Nexus";

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r bg-sidebar lg:block">
        <SidebarInner />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/70 px-4 backdrop-blur-xl lg:px-10">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="grid size-9 place-items-center rounded-lg border lg:hidden">
              <MenuGlyph />
            </SheetTrigger>
            <SheetContent side="left" className="w-80 border-r bg-sidebar p-0">
              <SheetTitle className="sr-only">Navegación</SheetTitle>
              <SidebarInner onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <h1 className="font-display text-lg tracking-tight text-foreground lg:text-xl">{title}</h1>
          <span className="ml-auto hidden items-center gap-2 font-mono text-[0.7rem] uppercase tracking-widest text-muted-foreground sm:flex">
            <span className="size-1.5 rounded-full bg-primary" />
            Ciclo cerrado activo
          </span>
        </header>

        <main className="flex-1 px-4 py-7 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
