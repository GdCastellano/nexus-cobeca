import { getCasosCompletos } from "@/lib/data";
import { HistorialView } from "@/components/historial/historial-view";

export const dynamic = "force-dynamic";

export default async function HistorialPage() {
  const casos = await getCasosCompletos();
  return <HistorialView casos={casos} />;
}
