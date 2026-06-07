import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

/**
 * Contrato de acción del ciclo cerrado. Hoy mockea n8n (registra la acción y
 * actualiza el caso). Si N8N_WEBHOOK_BASE está definido, reenvía a n8n real.
 *
 * Body: { caso_id, tipo_accion, payload? }
 * Resp: { resultado, ticket_id?, nuevo_estado }
 *
 * NOTA DE SEGURIDAD (MVP): este endpoint no exige autenticación porque el MVP
 * corre en local con sesión simulada (ver spec §12). El día del evento se debe
 * exigir Supabase Auth (caller autenticado + verificación de scope sobre caso_id)
 * y, para el callback de n8n, validar un HMAC con crypto.timingSafeEqual.
 */
const NUEVO_ESTADO: Record<string, "En Seguimiento" | "Resuelto"> = {
  "Crear Ticket": "En Seguimiento",
  "Notificar Supervisor de Sucursal": "En Seguimiento",
  "Aprobar y Archivar": "Resuelto",
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { caso_id, tipo_accion, responsable, payload } = body as {
    caso_id?: string;
    tipo_accion?: string;
    responsable?: string;
    payload?: Record<string, unknown>;
  };
  if (!caso_id || !tipo_accion) {
    return NextResponse.json({ error: "caso_id y tipo_accion requeridos" }, { status: 400 });
  }
  // Allowlist estricta: sin fallback fail-open para tipo_accion.
  if (!(tipo_accion in NUEVO_ESTADO)) {
    return NextResponse.json({ error: "tipo_accion inválido" }, { status: 400 });
  }
  // Acota el tamaño del payload del cliente.
  if (payload && JSON.stringify(payload).length > 4096) {
    return NextResponse.json({ error: "payload demasiado grande" }, { status: 413 });
  }

  // Reenvío a n8n real si está configurado.
  const base = process.env.N8N_WEBHOOK_BASE;
  if (base) {
    try {
      await fetch(`${base}/webhook/accion-caso`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      /* si n8n falla, seguimos con el registro local */
    }
  }

  const db = createServerClient();
  const ticketId = `TCK-${Math.floor(100000 + Math.random() * 899999)}`;

  await db.from("acciones_caso").insert({
    caso_id,
    tipo_accion,
    responsable: responsable ?? "Gerencia RRHH",
    payload: { ...(payload ?? {}), ticket_id: ticketId },
    resultado: "Confirmado",
  });

  const nuevo = NUEVO_ESTADO[tipo_accion];
  await db.from("casos_oraculo").update({ estado: nuevo }).eq("id", caso_id);

  // Al archivar se dispara la micro-encuesta de cierre.
  if (tipo_accion === "Aprobar y Archivar") {
    await db.from("acciones_caso").insert({
      caso_id,
      tipo_accion: "Enviar Encuesta",
      responsable: "Sistema Nexus",
      payload: { plantilla: "csat", canal: "Gmail" },
      resultado: "Confirmado",
    });
  }

  return NextResponse.json({
    resultado: "Confirmado",
    ticket_id: tipo_accion === "Crear Ticket" ? ticketId : undefined,
    nuevo_estado: nuevo,
  });
}
