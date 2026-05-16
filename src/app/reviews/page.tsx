import PageHeader from "@/components/ui/PageHeader";
import { listReviews } from "@/lib/repo";
import ReviewsClient from "./ReviewsClient";

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const reviews = await listReviews();
  return (
    <div className="space-y-5">
      <PageHeader
        title="Reviews & Feedback"
        description="Suara customer terhadap pelayanan teknisi."
      />
      <ReviewsClient reviews={reviews} />
    </div>
  );
}
