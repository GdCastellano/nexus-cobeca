import { cn } from "@/lib/utils";

/**
 * Marca propia de Nexus: un prisma refractando luz (la metáfora del producto:
 * datos dispersos -> señal clara). SVG dibujado a mano, sin librerías de íconos.
 */
export function NexusMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("size-full", className)} aria-hidden>
      <path d="M16 3 L28 16 L16 29 L4 16 Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" opacity="0.55" />
      <path d="M16 3 L16 29" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4 16 L16 12 L28 16" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9 22 L16 12 L23 22" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" opacity="0.8" />
    </svg>
  );
}

/** Monograma compacto para avatares/sellos. */
export function NexusMonogram({ className }: { className?: string }) {
  return (
    <span className={cn("font-display leading-none", className)}>N</span>
  );
}
