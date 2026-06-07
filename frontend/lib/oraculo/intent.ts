/**
 * Clasificador de intención del "Router Agent" híbrido del Oráculo.
 *
 * Decide si una consulta debe resolverse:
 *  - "dato_personal" → consulta SQL exacta a Supabase (anti-alucinación)
 *  - "politica"      → RAG sobre los manuales de COBECA
 *  - "general"       → conversación / saludo
 *
 * Es lógica pura (sin dependencias) para poder testearla con vitest.
 */
export type IntentTipo = "dato_personal" | "politica" | "general";

/** Campo de `empleados` que responde un dato personal (para la ruta SQL). */
export type CampoPersonal =
  | "dias_vacaciones_disponibles"
  | "salario"
  | "antiguedad_meses"
  | "fecha_vencimiento_permiso";

export interface Intent {
  tipo: IntentTipo;
  campo?: CampoPersonal;
}

const PERSONAL_MARKERS = [
  "mi ", "mis ", "tengo", "me quedan", "me corresponde", "me corresponden",
  "dispongo", "cuantos dias", "cuántos días", "cuanto gano", "cuánto gano",
];

const CAMPO_KEYS: { campo: CampoPersonal; keys: string[] }[] = [
  { campo: "dias_vacaciones_disponibles", keys: ["vacacion", "días disponibles", "dias disponibles"] },
  { campo: "salario", keys: ["salario", "sueldo", "gano", "bono", "quincena"] },
  { campo: "antiguedad_meses", keys: ["antig", "tiempo en la empresa", "cuanto llevo", "cuánto llevo"] },
  { campo: "fecha_vencimiento_permiso", keys: ["credencial", "permiso", "vence", "vencimiento"] },
];

const POLITICA_KEYS = [
  "protocolo", "cadena de frio", "cadena de frío", "norma", "manual", "beneficio",
  "turno", "politica", "política", "requisito", "medicament", "controlad",
  "cumplimiento", "como ", "cómo", "procedimiento", "reglamento", "seguro", "hcm",
  // Nómina / RRHH como política (sin marcador personal -> consulta general de norma)
  "pago", "quincena", "nómina", "nomina", "bono", "vacacion", "permiso",
  "credencial", "descanso", "horario", "constancia", "reembolso", "beneficios",
];

function normaliza(s: string): string {
  return ` ${s.toLowerCase().trim()} `;
}

export function classifyIntent(pregunta: string): Intent {
  const t = normaliza(pregunta);

  const tieneMarcador = PERSONAL_MARKERS.some((m) => t.includes(m));
  if (tieneMarcador) {
    for (const { campo, keys } of CAMPO_KEYS) {
      if (keys.some((k) => t.includes(k))) {
        return { tipo: "dato_personal", campo };
      }
    }
  }

  if (POLITICA_KEYS.some((k) => t.includes(k))) {
    return { tipo: "politica" };
  }

  return { tipo: "general" };
}
