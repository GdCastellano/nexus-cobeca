import type { Database } from "@/lib/database.types";

type Tables = Database["public"]["Tables"];
type Views = Database["public"]["Views"];

export type Empleado = Tables["empleados"]["Row"];
export type CasoOraculo = Tables["casos_oraculo"]["Row"];
export type AccionCaso = Tables["acciones_caso"]["Row"];
export type DocumentoPolitica = Tables["documentos_politica"]["Row"];

export type KpiRow = Views["v_kpis"]["Row"];
export type TendenciaRow = Views["v_tendencia_sentimiento"]["Row"];
export type FriccionRow = Views["v_top_fricciones"]["Row"];
export type CumplimientoRow = Views["v_cumplimiento_regentes"]["Row"];
export type HeatmapRow = Views["v_heatmap_consultas"]["Row"];

/** Caso con los datos del empleado embebidos (join). */
export type CasoConEmpleado = CasoOraculo & { empleados: Empleado | null };

export const CANAL_META: Record<string, { label: string; icon: string }> = {
  "Web Chat": { label: "Chat Web", icon: "message-circle" },
  Gmail: { label: "Gmail", icon: "mail" },
  "Farmacia Física": { label: "Farmacia Física", icon: "store" },
  "Redes Sociales": { label: "Redes Sociales", icon: "share-2" },
};
