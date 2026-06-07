import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

/**
 * Contrato: dispara la micro-encuesta de satisfacción (CSAT) por correo al
 * cerrar un caso. Hoy registra el envío; el día del evento n8n envía el email.
 * Body: { caso_id, empleado_correo?, plantilla? }
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { caso_id, empleado_correo, plantilla } = body as {
    caso_id?: string;
    empleado_correo?: string;
    plantilla?: string;
  };
  if (!caso_id) {
    return NextResponse.json({ error: "caso_id requerido" }, { status: 400 });
  }

  const db = createServerClient();
  await db.from("acciones_caso").insert({
    caso_id,
    tipo_accion: "Enviar Encuesta",
    responsable: "Sistema Nexus",
    payload: { plantilla: plantilla ?? "csat", destino: empleado_correo ?? null },
    resultado: "Confirmado",
  });

  return NextResponse.json({ enviado: true, canal: "Gmail" });
}
