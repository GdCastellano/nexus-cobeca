import type { RagHit } from "./rag";

/** Respuesta determinista para consultas de política cuando no hay LLM. */
export function fallbackPolitica(hits: RagHit[]): string {
  if (!hits.length) {
    return "No encontré una política específica para tu consulta. Te recomiendo validarlo con tu Supervisor de Sucursal o con RRHH; si quieres, puedo escalar el caso.";
  }
  const h = hits[0];
  return `Según el ${h.titulo} (${h.seccion}): ${h.contenido}`;
}

/** Respuesta para conversación general / saludo sin LLM. */
export function fallbackGeneral(): string {
  return "¡Hola! Soy el Oráculo de COBECA. Puedo ayudarte con tus datos (vacaciones, salario, credenciales) y con las políticas de la empresa (turnos, cadena de frío, beneficios). ¿Qué necesitas?";
}
