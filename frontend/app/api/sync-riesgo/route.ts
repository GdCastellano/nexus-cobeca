import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { predictBatch, type RiskInput } from "@/lib/analytics";

/**
 * Sincronización predictiva: recalcula el riesgo de fuga de TODA la plantilla
 * con el modelo Python (RandomForest) y lo persiste en `empleados`. Esto cierra
 * el loop ML → BD: el dashboard pasa a reflejar el modelo real, no solo el seed.
 *
 * Pensado para dispararse desde n8n (Schedule Trigger) o manualmente.
 * Resp: { ok, modelo, total, actualizados }
 */
export async function POST() {
  const db = createServerClient();
  const { data: empleados, error } = await db.from("empleados").select("*");
  if (error || !empleados) {
    return NextResponse.json({ ok: false, error: "no se pudo leer empleados" }, { status: 500 });
  }

  const inputs: RiskInput[] = empleados.map((e) => ({
    antiguedad_meses: e.antiguedad_meses,
    satisfaccion_laboral: e.satisfaccion_laboral ?? 5,
    salario: Number(e.salario),
    rol: e.rol,
    sede: e.sede,
    turno: e.turno ?? "Diurno",
    dias_vacaciones_disponibles: e.dias_vacaciones_disponibles ?? 15,
    credenciales_sanitarias_al_dia: e.credenciales_sanitarias_al_dia ?? true,
    fecha_vencimiento_permiso: e.fecha_vencimiento_permiso,
  }));

  const scores = await predictBatch(inputs);
  if (!scores) {
    return NextResponse.json(
      { ok: false, modelo: false, error: "motor analítico no disponible", total: empleados.length },
      { status: 503 },
    );
  }

  let actualizados = 0;
  await Promise.all(
    empleados.map((e, i) => {
      const s = scores[i];
      if (!s) return Promise.resolve();
      actualizados++;
      return db
        .from("empleados")
        .update({ score_fuga_predictivo: s.score_fuga_predictivo, riesgo_fuga: s.riesgo_fuga })
        .eq("id", e.id);
    }),
  );

  return NextResponse.json({ ok: true, modelo: true, total: empleados.length, actualizados });
}
