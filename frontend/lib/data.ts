import "server-only";
import { createServerClient } from "@/lib/supabase/server";
import type {
  Empleado,
  CasoConEmpleado,
  KpiRow,
  TendenciaRow,
  FriccionRow,
  CumplimientoRow,
  HeatmapRow,
  AccionCaso,
} from "@/lib/types";

/** Cada helper degrada con elegancia (devuelve vacío) si Supabase no responde. */
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    console.error("[data] fallo de consulta:", e);
    return fallback;
  }
}

export async function getKpis(): Promise<KpiRow | null> {
  return safe(async () => {
    const db = createServerClient();
    const { data } = await db.from("v_kpis").select("*").single();
    return data;
  }, null);
}

export async function getTendencia(): Promise<TendenciaRow[]> {
  return safe(async () => {
    const db = createServerClient();
    const { data } = await db.from("v_tendencia_sentimiento").select("*");
    return data ?? [];
  }, []);
}

export async function getFricciones(): Promise<FriccionRow[]> {
  return safe(async () => {
    const db = createServerClient();
    const { data } = await db.from("v_top_fricciones").select("*");
    return data ?? [];
  }, []);
}

export async function getCumplimiento(): Promise<CumplimientoRow | null> {
  return safe(async () => {
    const db = createServerClient();
    const { data } = await db.from("v_cumplimiento_regentes").select("*").single();
    return data;
  }, null);
}

export async function getHeatmap(): Promise<HeatmapRow[]> {
  return safe(async () => {
    const db = createServerClient();
    const { data } = await db.from("v_heatmap_consultas").select("*");
    return data ?? [];
  }, []);
}

/** Casos abiertos para la cola del Centro de Comando. */
export async function getColaCasos(): Promise<CasoConEmpleado[]> {
  return safe(async () => {
    const db = createServerClient();
    const { data } = await db
      .from("casos_oraculo")
      .select("*, empleados(*)")
      .in("estado", ["Nuevo", "En Análisis"])
      .order("created_at", { ascending: false });
    return (data as CasoConEmpleado[]) ?? [];
  }, []);
}

/** Todos los casos con empleado y acciones (para Historial / Case Journey). */
export async function getCasosCompletos(): Promise<
  (CasoConEmpleado & { acciones_caso: AccionCaso[] })[]
> {
  return safe(async () => {
    const db = createServerClient();
    const { data } = await db
      .from("casos_oraculo")
      .select("*, empleados(*), acciones_caso(*)")
      .order("created_at", { ascending: false });
    return (data as (CasoConEmpleado & { acciones_caso: AccionCaso[] })[]) ?? [];
  }, []);
}

export async function getEmpleados(): Promise<Empleado[]> {
  return safe(async () => {
    const db = createServerClient();
    const { data } = await db
      .from("empleados")
      .select("*")
      .order("score_fuga_predictivo", { ascending: false });
    return data ?? [];
  }, []);
}
