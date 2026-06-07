import { cn } from "@/lib/utils";

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground", className)}>
      {children}
    </p>
  );
}

/** Tarjeta editorial: cabecera con eyebrow + título y regla fina, sin íconos en caja. */
export function Panel({
  label,
  title,
  action,
  children,
  className,
}: {
  label?: string;
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border bg-card", className)}>
      {(label || title || action) && (
        <header className="flex items-start justify-between gap-3 border-b border-border/60 px-5 py-4">
          <div>
            {label && <Eyebrow>{label}</Eyebrow>}
            {title && <h3 className="mt-1.5 font-display text-lg leading-none text-foreground">{title}</h3>}
          </div>
          {action}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}
