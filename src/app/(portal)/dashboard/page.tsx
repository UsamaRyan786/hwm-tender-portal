import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Tender, SyncLog } from "@/models";
import { Topbar } from "@/components/Topbar";
import { StatCards } from "@/components/StatCards";
import { SyncButton } from "@/components/SyncButton";
import { canSyncTenders, ROLE_LABELS, type Role } from "@/lib/roles";
import { COMPANY_FLOW_STAGES } from "@/lib/business-flow";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  const role = session!.user.role as Role;
  await connectDB();

  const [total, interested, bidding, submitted, recent, lastSync] =
    await Promise.all([
      Tender.countDocuments(),
      Tender.countDocuments({
        pipelineStatus: { $in: ["INTERESTED", "REVIEWING"] },
      }),
      Tender.countDocuments({ pipelineStatus: "BIDDING" }),
      Tender.countDocuments({ pipelineStatus: "SUBMITTED" }),
      Tender.find()
        .sort({ relevanceScore: -1, syncedAt: -1 })
        .limit(8)
        .lean(),
      SyncLog.findOne().sort({ startedAt: -1 }).lean(),
    ]);

  const roleHint =
    role === "MARKETING"
      ? "Stage 1–2: Discover PPRA waste opportunities and qualify hot leads."
      : role === "FINANCE"
        ? "Stage 4: Control bid fees/securities, employee salaries, payroll and expenses."
        : role === "OPERATIONS"
          ? "Stage 5: Convert won tenders into delivery projects and field work."
          : role === "BID_TEAM"
            ? "Stage 3: Prepare and submit bids for assigned opportunities."
            : "Oversee the full company loop: Discover → Qualify → Bid → Fund → Deliver → Close.";

  return (
    <div>
      <Topbar title={`${ROLE_LABELS[role]} dashboard`} subtitle={roleHint} />

      <section className="hwm-card mb-5 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Ideal company operating loop
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
          {COMPANY_FLOW_STAGES.map((stage) => (
            <div key={stage.id} className="rounded-lg bg-mint px-3 py-2">
              <p className="text-xs font-semibold text-brand-dark">{stage.label}</p>
              <p className="text-[11px] text-slate-600">{stage.owner}</p>
            </div>
          ))}
        </div>
      </section>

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
                  <tr key={String(t._id)}>
                    <td>
                      <Link
                        href={`/tenders/${String(t._id)}`}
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
