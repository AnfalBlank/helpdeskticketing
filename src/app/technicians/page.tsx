import PageHeader from "@/components/ui/PageHeader";
import { listTechnicians } from "@/lib/repo";
import TechniciansClient from "./TechniciansClient";

export const dynamic = "force-dynamic";

export default async function TechniciansPage() {
  const technicians = await listTechnicians();
  return (
    <div className="space-y-5">
      <PageHeader
        title="Technicians"
        description="Performa dan ketersediaan tim teknisi."
      />
      <TechniciansClient technicians={technicians} />
    </div>
  );
}
