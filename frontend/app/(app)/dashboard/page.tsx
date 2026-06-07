import { getKpis } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const kpis = await getKpis();
  return (
    <div className="text-muted-foreground">
      Dashboard — en construcción. KPIs: {kpis ? JSON.stringify(kpis) : "sin datos"}
    </div>
  );
}
