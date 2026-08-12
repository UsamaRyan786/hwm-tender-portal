import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Topbar } from "@/components/Topbar";
import { StatCards } from "@/components/StatCards";
import { SyncButton } from "@/components/SyncButton";

export default async function MarketingPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN" && session?.user.role !== "MARKETING") {
    redirect("/dashboard");
  }

  const [hot, newOnes, notes] = await Promise.all([
    prisma.tender.findMany({
      where: { relevanceScore: { gte: 40 } },
      orderBy: { relevanceScore: "desc" },
      take: 12,
    }),
    prisma.tender.count({ where: { pipelineStatus: "NEW" } }),
    prisma.tenderNote.count(),
  ]);

  return (
    <div>
      <Topbar
        title="Marketing hub"
        subtitle="Discover waste, cleaning, and recycling tenders for outreach and lead qualification."
      />

      <div className="mb-5 flex justify-end">
        <SyncButton />
      </div>

      <StatCards
        stats={[
          { label: "Hot leads (score ≥ 40)", value: hot.length },
          { label: "Unreviewed (NEW)", value: newOnes },
          { label: "Team notes logged", value: notes },
          {
            label: "Focus keywords",
            value: "waste+",
            hint: "cleaning, disposal, recycling, sewerage",
          },
        ]}
      />

      <section className="hwm-card mt-6 overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <h2 className="font-display text-xl text-navy">Priority opportunities</h2>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Tender</th>
                <th>Org / City</th>
                <th>Keywords</th>
                <th>Score</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {hot.map((t) => (
                <tr key={t.id}>
                  <td>
                    <p className="font-semibold text-navy">{t.tenderNo}</p>
                    <p className="max-w-md text-sm text-slate-600">{t.title}</p>
                  </td>
                  <td className="text-sm">
                    {t.organization}
                    <br />
                    <span className="text-slate-500">{t.city || "Pakistan"}</span>
                  </td>
                  <td className="text-xs">{t.matchedKeyword}</td>
                  <td>
                    <span className="badge badge-amber">{t.relevanceScore}</span>
                  </td>
                  <td>
                    <Link
                      href={`/tenders/${t.id}`}
                      className="text-sm font-semibold text-brand"
                    >
                      Qualify
                    </Link>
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
