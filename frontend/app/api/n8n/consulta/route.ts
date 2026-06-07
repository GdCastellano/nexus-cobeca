import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { responder } from "@/lib/oraculo/router";
import type { Empleado } from "@/lib/types";

/**
 * Contrato inbound: una consulta llega desde un canal externo (vía n8n) y se
 * resuelve con el router híbrido, registrando el caso con su canal de origen.
 * Body: { canal_origen, empleado: {id}, pregunta_completa }
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { canal_origen, empleado, pregunta_completa } = body as {
    canal_origen?: string;
    empleado?: { id?: number };
    pregunta_completa?: string;
  };
  if (!pregunta_completa?.trim()) {
    return NextResponse.json({ error: "pregunta_completa requerida" }, { status: 400 });
  }

  const db = createServerClient();
  let emp: Empleado | null = null;
  if (empleado?.id) {
    const { data } = await db.from("empleados").select("*").eq("id", empleado.id).single();
    emp = data;
  }

  const r = await responder(pregunta_completa, emp);
  const { data: caso } = await db
    .from("casos_oraculo")
    .insert({
      empleado_id: emp ? emp.id : null,
      canal_origen: canal_origen ?? "Gmail",
      pregunta_completa,
      analisis_sentimiento: r.sentimiento,
      topico_principal: r.topico,
      causas_raiz: r.causas_raiz,
      respuesta_ia: r.respuesta,
      fuente_manual_citada: r.fuente_manual_citada,
      estado: "Nuevo",
    })
    .select("id")
    .single();

  return NextResponse.json({
    casoId: caso?.id ?? null,
    topico_principal: r.topico,
    analisis_sentimiento: r.sentimiento,
    causas_raiz: r.causas_raiz,
    respuesta_ia: r.respuesta,
    fuente_manual_citada: r.fuente_manual_citada,
    ruta: r.ruta,
  });
}
