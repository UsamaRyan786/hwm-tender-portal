import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Tender } from "@/models/Tender";
import { Topbar } from "@/components/Topbar";
import { StatCards } from "@/components/StatCards";

export default async function OperationsPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN" && session?.user.role !== "OPERATIONS") {
    redirect("/dashboard");
  }

  await connectDB();
  const tenders = await Tender.find({
    $or: [
      { pipelineStatus: { $in: ["WON", "BIDDING", "SUBMITTED"] } },
      { matchedKeyword: { $regex: "cleaning", $options: "i" } },
    ],
  })
    .sort({ updatedAt: -1 })
    .limit(40)
    .lean();

  return (
    <div>
      <Topbar
        title="Operations — Delivery desk"
        subtitle="Stage 5: Track won/awarded waste & cleaning work and convert into delivery projects."
      />

      <StatCards
        stats={[
          { label: "Ops-relevant tenders", value: tenders.length },
          {
            label: "Won",
            value: tenders.filter((t) => t.pipelineStatus === "WON").length,
          },
          {
            label: "In delivery pipeline",
            value: tenders.filter((t) =>
              ["BIDDING", "SUBMITTED", "WON"].includes(t.pipelineStatus || ""),
            ).length,
          },
          {
            label: "Coverage",
            value: "Lahore+",
            hint: "Align crews once a bid is won",
          },
        ]}
      />

      <section className="hwm-card mt-6 overflow-hidden">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Tender</th>
                <th>City</th>
                <th>Keyword</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tenders.map((t) => (
                <tr key={String(t._id)}>
                  <td>
                    <Link
                      href={`/tenders/${String(t._id)}`}
                      className="font-semibold text-brand"
                    >
                      {t.tenderNo}
                    </Link>
                    <p className="max-w-lg text-sm text-slate-600">{t.title}</p>
                  </td>
                  <td className="text-sm">{t.city || "—"}</td>
                  <td className="text-xs">{t.matchedKeyword}</td>
                  <td>
                    <span className="badge badge-green">{t.pipelineStatus}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
