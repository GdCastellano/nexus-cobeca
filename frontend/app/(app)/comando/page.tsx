import { getColaCasos } from "@/lib/data";
import { ComandoFlow } from "@/components/comando/comando-flow";

export const dynamic = "force-dynamic";

export default async function ComandoPage() {
  const casos = await getColaCasos();
  return <ComandoFlow casos={casos} />;
}
