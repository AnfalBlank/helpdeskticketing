import PageHeader from "@/components/ui/PageHeader";
import { listSPK } from "@/lib/repo";
import SPKClient from "./SPKClient";

export const dynamic = "force-dynamic";

export default async function SPKPage() {
  const spks = await listSPK();
  return (
    <div className="space-y-5">
      <PageHeader
        title="Work Orders (SPK)"
        description="Daftar surat perintah kerja dan progressnya."
      />
      <SPKClient spks={spks} />
    </div>
  );
}
