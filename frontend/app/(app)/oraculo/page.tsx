import { getEmpleados } from "@/lib/data";
import { Chat } from "@/components/oraculo/chat";

export const dynamic = "force-dynamic";

export default async function OraculoPage() {
  const empleados = await getEmpleados();
  return <Chat empleados={empleados} />;
}
