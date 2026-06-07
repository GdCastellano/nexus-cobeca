"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MessageSquareText,
  LayoutGrid,
  History,
  BarChart3,
  Menu,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";

const NAV = [
  { href: "/oraculo", label: "Oráculo", desc: "Chat 24/7", icon: MessageSquareText },
  { href: "/comando", label: "Comando", desc: "Cola operativa", icon: LayoutGrid },
  { href: "/historial", label: "Historial", desc: "Ciclo cerrado", icon: History },
  { href: "/dashboard", label: "Dashboard", desc: "Inteligencia", icon: BarChart3 },
];

const TITLES: Record<string, string> = {
  "/oraculo": "Oráculo",
  "/comando": "Centro de Comando Operativo",
  "/historial": "Historial y Seguimiento",
  "/dashboard": "Inteligencia Ejecutiva",
};

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3 px-2">
      <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
        <Sparkles className="size-5" />
      </span>
      <span className="leading-tight">
        <span className="font-display block text-xl tracking-tight text-foreground">
          Nexus
        </span>
        <span className="block text-[0.65rem] font-medium uppercase tracking-[0.22em] text-muted-foreground">
          COBECA
        </span>
      </span>
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
              active
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
            )}
          >
            {active && (
              <span className="absolute left-0 top-1/2 h-6 -translate-y-1/2 rounded-r-full border-l-2 border-primary" />
            )}
            <Icon
              className={cn(
                "size-[1.15rem] shrink-0",
                active ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
              )}
            />
            <span className="flex flex-col">
              <span className="text-sm font-medium leading-none">{item.label}</span>
              <span className="mt-1 text-[0.7rem] leading-none text-muted-foreground/70">
                {item.desc}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarInner({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-8 p-4">
      <div className="pt-2">
        <Brand />
      </div>
      <NavLinks onNavigate={onNavigate} />
      <div className="mt-auto rounded-2xl border bg-card/60 p-4">
        <p className="text-[0.7rem] uppercase tracking-widest text-muted-foreground">
          Sesión
        </p>
        <p className="mt-1 font-display text-base text-foreground">Gerencia RRHH</p>
        <p className="text-xs text-muted-foreground">Farmacias SAAS · Región Centro</p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const title = TITLES[pathname] ?? "Nexus";

  return (
    <div className="flex min-h-screen">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r bg-sidebar lg:block">
        <SidebarInner />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-xl lg:px-8">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="grid size-9 place-items-center rounded-lg border lg:hidden">
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-r bg-sidebar p-0">
              <SheetTitle className="sr-only">Navegación</SheetTitle>
              <SidebarInner onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <h1 className="font-display text-lg tracking-tight text-foreground lg:text-xl">
            {title}
          </h1>
          <span className="ml-auto hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
            <span className="size-1.5 rounded-full bg-primary animate-pulse" />
            Ciclo cerrado activo
          </span>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
