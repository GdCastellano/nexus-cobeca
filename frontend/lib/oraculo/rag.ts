import "server-only";
import { createServerClient } from "@/lib/supabase/server";
import type { DocumentoPolitica } from "@/lib/types";

export interface RagHit {
  contenido: string;
  titulo: string;
  seccion: string;
  categoria: string;
  score: number;
}

const STOP = new Set([
  "el", "la", "los", "las", "un", "una", "de", "del", "y", "o", "que", "cual",
  "cuál", "como", "cómo", "es", "en", "mi", "mis", "para", "por", "con", "se",
  "qué", "que", "a", "al", "lo", "su", "tengo", "hay", "me", "te", "este", "esta",
]);

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

/**
 * Recuperación RAG sobre los manuales de COBECA.
 * Hoy: ranking por solapamiento de términos (keyword match).
 * Día D: conmutar a embeddings con la columna `embedding` (pgvector) +
 *        una función `match_documents` por similitud de coseno.
 */
export async function retrieve(pregunta: string, limit = 3): Promise<RagHit[]> {
  const db = createServerClient();
  const { data } = await db.from("documentos_politica").select("*");
  const docs = (data ?? []) as DocumentoPolitica[];
  const terms = new Set(tokenize(pregunta));
  if (terms.size === 0) return [];

  const scored = docs.map((d) => {
    const docTerms = tokenize(`${d.titulo} ${d.seccion} ${d.categoria} ${d.contenido}`);
    let score = 0;
    for (const t of docTerms) if (terms.has(t)) score += 1;
    return { d, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => ({
      contenido: s.d.contenido,
      titulo: s.d.titulo,
      seccion: s.d.seccion,
      categoria: s.d.categoria,
      score: s.score,
    }));
}
