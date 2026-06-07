import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { responder } from "@/lib/oraculo/router";
import type { Empleado } from "@/lib/types";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { pregunta, empleadoId, canal } = body as {
    pregunta?: string;
    empleadoId?: number;
    canal?: string;
  };
  if (!pregunta?.trim()) {
    return NextResponse.json({ error: "pregunta requerida" }, { status: 400 });
  }

  const db = createServerClient();
  let empleado: Empleado | null = null;
  if (empleadoId) {
    const { data } = await db.from("empleados").select("*").eq("id", empleadoId).single();
    empleado = data;
  }

  const t0 = Date.now();
  const r = await responder(pregunta, empleado);
  const tiempo = Math.max(1, Math.round((Date.now() - t0) / 1000));

  // Cierre del ciclo: cada consulta queda registrada como caso.
  const { data: caso } = await db
    .from("casos_oraculo")
    .insert({
      empleado_id: empleado ? empleado.id : null,
      canal_origen: canal ?? "Web Chat",
      pregunta_completa: pregunta,
      analisis_sentimiento: r.sentimiento,
      topico_principal: r.topico,
      causas_raiz: r.causas_raiz,
      respuesta_ia: r.respuesta,
      fuente_manual_citada: r.fuente_manual_citada,
      estado: "Nuevo",
      tiempo_respuesta_segundos: tiempo,
    })
    .select("id")
    .single();

  return NextResponse.json({ ...r, casoId: caso?.id ?? null });
}
