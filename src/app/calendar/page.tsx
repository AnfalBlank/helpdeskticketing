import PageHeader from "@/components/ui/PageHeader";
import { listSPK, listTechnicians } from "@/lib/repo";
import CalendarClient from "./CalendarClient";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const [spks, technicians] = await Promise.all([
    listSPK(),
    listTechnicians()
  ]);
  return (
    <div className="space-y-5">
      <PageHeader
        title="Calendar & Scheduling"
        description="Lihat jadwal teknisi dan SPK yang sedang dikerjakan."
      />
      <CalendarClient spks={spks} technicians={technicians} />
    </div>
  );
}
