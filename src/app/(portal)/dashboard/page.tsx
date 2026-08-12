import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Topbar } from "@/components/Topbar";
import { StatCards } from "@/components/StatCards";
import { SyncButton } from "@/components/SyncButton";
import { canSyncTenders, ROLE_LABELS, type Role } from "@/lib/roles";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  const role = session!.user.role as Role;

  const [total, interested, bidding, submitted, recent, lastSync] =
    await Promise.all([
      prisma.tender.count(),
      prisma.tender.count({
        where: { pipelineStatus: { in: ["INTERESTED", "REVIEWING"] } },
      }),
      prisma.tender.count({ where: { pipelineStatus: "BIDDING" } }),
      prisma.tender.count({ where: { pipelineStatus: "SUBMITTED" } }),
      prisma.tender.findMany({
        orderBy: [{ relevanceScore: "desc" }, { syncedAt: "desc" }],
        take: 8,
      }),
      prisma.syncLog.findFirst({ orderBy: { startedAt: "desc" } }),
    ]);

  const roleHint =
    role === "MARKETING"
      ? "Focus on high-relevance opportunities and outreach notes."
      : role === "FINANCE"
        ? "Review tenders needing bid security, fees, or cost checks."
        : role === "OPERATIONS"
          ? "Track cleaning/waste jobs that may become delivery work."
          : role === "BID_TEAM"
            ? "Prepare proposals for INTERESTED and BIDDING tenders."
            : "Oversee sync, users, and company-wide tender pipeline.";

  return (
    <div>
      <Topbar
        title={`${ROLE_LABELS[role]} dashboard`}
        subtitle={roleHint}
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="hwm-card px-4 py-3 text-sm text-slate-600">
          Last PPRA sync:{" "}
          <strong className="text-navy">
            {lastSync?.finishedAt
              ? new Date(lastSync.finishedAt).toLocaleString()
              : "Not yet synced"}
          </strong>
          {lastSync?.message ? (
            <span className="ml-2 text-xs">({lastSync.message})</span>
          ) : null}
        </div>
        {canSyncTenders(role) ? <SyncButton /> : null}
      </div>

      <StatCards
        stats={[
          { label: "Waste-related tenders", value: total, hint: "From PPRA filters" },
          { label: "In review / interested", value: interested },
          { label: "Bidding now", value: bidding },
          { label: "Submitted", value: submitted },
        ]}
      />

      <section className="hwm-card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-xl text-navy">Top relevant tenders</h2>
          <Link href="/tenders" className="text-sm font-semibold text-brand">
            View all
          </Link>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Tender</th>
                <th>Organization</th>
                <th>Keyword</th>
                <th>Closing</th>
                <th>Pipeline</th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No tenders yet. Use <strong>Sync Waste Tenders</strong> to pull
                    from PPRA.
                  </td>
                </tr>
              ) : (
                recent.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <Link
                        href={`/tenders/${t.id}`}
                        className="font-semibold text-brand-dark hover:underline"
                      >
                        {t.tenderNo}
                      </Link>
                      <p className="mt-1 max-w-md text-sm text-slate-600">
                        {t.title}
                      </p>
                    </td>
                    <td className="text-sm">{t.organization || "—"}</td>
                    <td>
                      <span className="badge badge-green">
                        {t.matchedKeyword?.split(",")[0] || "waste"}
                      </span>
                    </td>
                    <td className="text-sm">{t.closingAt || "—"}</td>
                    <td>
                      <span className="badge badge-navy">{t.pipelineStatus}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
