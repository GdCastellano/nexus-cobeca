import "server-only";
import { classifyIntent, type CampoPersonal } from "./intent";
import { retrieve, type RagHit } from "./rag";
import { askGemini } from "./gemini";
import { fallbackPolitica, fallbackGeneral } from "./fallback";
import type { Empleado } from "@/lib/types";

export interface RespuestaOraculo {
  respuesta: string;
  ruta: "SQL" | "RAG" | "General";
  topico: string;
  sentimiento: string;
  causas_raiz: string[];
  fuente_manual_citada: string | null;
}

const NEG = ["no ", "error", "dañad", "danad", "mal", "molest", "queja", "tarda", "lento", "lenta", "falla", "bloque", "riesgo"];
const POS = ["gracias", "excelente", "genial", "perfecto", "buenísimo", "buenisimo"];

function sentimiento(pregunta: string): string {
  const t = ` ${pregunta.toLowerCase()} `;
  if (POS.some((w) => t.includes(w))) return "Positivo";
  if (NEG.some((w) => t.includes(w))) return "Negativo";
  return "Neutro";
}

function topicoDeCampo(campo: CampoPersonal): string {
  return campo === "fecha_vencimiento_permiso" ? "Siniestros/Salud" : "Nómina";
}

function topicoDeCategoria(cat?: string): string {
  switch (cat) {
    case "Sanitario": return "Siniestros/Salud";
    case "Turnos": return "Turnos";
    case "TI": return "TI";
    default: return "Nómina";
  }
}

/** Ruta SQL: responde con el valor EXACTO de la BD (anti-alucinación). */
function responderDato(campo: CampoPersonal, e: Empleado): string {
  switch (campo) {
    case "dias_vacaciones_disponibles":
      return `Tienes **${e.dias_vacaciones_disponibles} días** de vacaciones disponibles, ${e.nombre.split(" ")[0]}. Recuerda solicitarlas con 15 días de anticipación por el portal de RRHH.`;
    case "salario":
      return `Tu salario mensual registrado es de **Bs. ${Number(e.salario).toLocaleString("es-VE")}**. Los pagos se realizan los días 15 y último de cada mes.`;
    case "antiguedad_meses": {
      const anios = (e.antiguedad_meses / 12).toFixed(1);
      return `Llevas **${e.antiguedad_meses} meses** en COBECA (${anios} años) en la sede ${e.sucursal}.`;
    }
    case "fecha_vencimiento_permiso": {
      if (!e.fecha_vencimiento_permiso) {
        return `No tengo registrada una fecha de vencimiento de permiso sanitario para tu perfil. Si eres Farmacéutico Regente, verifica con RRHH.`;
      }
      const venc = new Date(e.fecha_vencimiento_permiso);
      const dias = Math.ceil((venc.getTime() - Date.now()) / 86400000);
      const fecha = venc.toLocaleDateString("es-VE");
      if (dias < 0) return `⚠️ Tu credencial sanitaria está **vencida** desde el ${fecha}. Opera con credencial vigente es obligatorio; tramita la renovación de inmediato.`;
      if (dias <= 30) return `⚠️ Tu credencial sanitaria vence el **${fecha}** (en ${dias} días). Te recomiendo iniciar la renovación ya para evitar multas regulatorias.`;
      return `Tu credencial sanitaria está vigente hasta el **${fecha}** (faltan ${dias} días).`;
    }
  }
}

function buildPromptPolitica(pregunta: string, hits: RagHit[], e: Empleado | null): string {
  const contexto = hits
    .map((h, i) => `[${i + 1}] ${h.titulo} — ${h.seccion}: ${h.contenido}`)
    .join("\n");
  return [
    "Eres el Oráculo de COBECA, asistente interno de RRHH para empleados de farmacias y centros de distribución.",
    "Responde en español, claro y breve (máx. 4 frases), en tono cercano y profesional.",
    "Usa ÚNICAMENTE el siguiente contexto de políticas. Si no alcanza, dilo y sugiere escalar a RRHH. Cita la fuente entre paréntesis.",
    e ? `Empleado: ${e.nombre}, ${e.rol} en ${e.sucursal}.` : "",
    "",
    "CONTEXTO:",
    contexto || "(sin coincidencias)",
    "",
    `PREGUNTA: ${pregunta}`,
  ].join("\n");
}

/** Orquestador del Router Agent híbrido. */
export async function responder(
  pregunta: string,
  empleado: Empleado | null,
): Promise<RespuestaOraculo> {
  const intent = classifyIntent(pregunta);
  const sent = sentimiento(pregunta);

  // Ruta SQL — dato personal exacto
  if (intent.tipo === "dato_personal" && intent.campo && empleado) {
    return {
      respuesta: responderDato(intent.campo, empleado),
      ruta: "SQL",
      topico: topicoDeCampo(intent.campo),
      sentimiento: sent,
      causas_raiz: [],
      fuente_manual_citada: "Base de datos estructurada (dato exacto)",
    };
  }

  // Ruta RAG — política / normativa
  if (intent.tipo === "politica") {
    const hits = await retrieve(pregunta);
    const fuente = hits[0] ? `${hits[0].titulo} — ${hits[0].seccion}` : null;
    const llm = await askGemini(buildPromptPolitica(pregunta, hits, empleado));
    return {
      respuesta: llm ?? fallbackPolitica(hits),
      ruta: "RAG",
      topico: topicoDeCategoria(hits[0]?.categoria),
      sentimiento: sent,
      causas_raiz: hits[0] ? [hits[0].categoria.toLowerCase()] : [],
      fuente_manual_citada: fuente,
    };
  }

  // General
  const llm = await askGemini(
    `Eres el Oráculo de COBECA. Responde en español, cordial y breve. Pregunta: ${pregunta}`,
  );
  return {
    respuesta: llm ?? fallbackGeneral(),
    ruta: "General",
    topico: "TI",
    sentimiento: sent,
    causas_raiz: [],
    fuente_manual_citada: null,
  };
}
