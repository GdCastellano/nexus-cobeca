import { NextResponse } from "next/server";
import { predictRisk, type RiskInput } from "@/lib/analytics";

/** Proxy al motor analítico Python (evita CORS / exponer la URL interna). */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as RiskInput;
  const out = await predictRisk(body);
  if (!out) {
    return NextResponse.json(
      { error: "motor analítico no disponible" },
      { status: 503 },
    );
  }
  return NextResponse.json(out);
}
