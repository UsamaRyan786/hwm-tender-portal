import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Tender } from "@/models/Tender";
import { auth } from "@/lib/auth";
import { Topbar } from "@/components/Topbar";
import { SyncButton } from "@/components/SyncButton";
import { canSyncTenders } from "@/lib/roles";

export default async function TendersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; keyword?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const q = params.q?.trim();
  const status = params.status?.trim();
  const keyword = params.keyword?.trim();

  await connectDB();

  const filter: Record<string, unknown> = {};
  if (status) filter.pipelineStatus = status;
  if (keyword) filter.matchedKeyword = { $regex: keyword, $options: "i" };
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { tenderNo: { $regex: q, $options: "i" } },
      { organization: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { city: { $regex: q, $options: "i" } },
    ];
  }

  const tenders = await Tender.find(filter)
    .sort({ relevanceScore: -1, syncedAt: -1 })
    .lean();

  return (
    <div>
      <Topbar
        title="PPRA waste tenders"
        subtitle="Synced from epms.ppra.gov.pk with waste-management keyword filters."
      />

      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <form className="hwm-card grid w-full max-w-4xl gap-3 p-4 md:grid-cols-4">
          <label className="text-sm md:col-span-2">
            <span className="mb-1 block text-slate-600">Search</span>
            <input
              className="input"
              name="q"
              defaultValue={q}
              placeholder="Title, org, city, tender no…"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Pipeline</span>
            <select className="input" name="status" defaultValue={status || ""}>
              <option value="">All</option>
              {[
                "NEW",
                "REVIEWING",
                "INTERESTED",
                "BIDDING",
                "SUBMITTED",
                "WON",
                "LOST",
                "SKIPPED",
              ].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Keyword</span>
            <input
              className="input"
              name="keyword"
              defaultValue={keyword}
              placeholder="waste, cleaning…"
            />
          </label>
          <button type="submit" className="hwm-btn hwm-btn-primary md:col-span-4 md:w-fit">
            Apply filters
          </button>
        </form>
        {canSyncTenders(session?.user.role) ? <SyncButton /> : null}
      </div>

      <section className="hwm-card overflow-hidden">
        <div className="border-b border-line px-5 py-4 text-sm text-slate-600">
          Showing <strong className="text-navy">{tenders.length}</strong> tenders
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Tender No</th>
                <th>Details</th>
                <th>Location</th>
                <th>Closing</th>
                <th>Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tenders.map((t) => (
                <tr key={String(t._id)}>
                  <td>
                    <Link
                      href={`/tenders/${String(t._id)}`}
                      className="font-semibold text-brand hover:underline"
                    >
                      {t.tenderNo}
                    </Link>
                  </td>
                  <td>
                    <p className="font-medium text-navy">{t.title}</p>
                    <p className="mt-1 max-w-xl text-sm text-slate-600 line-clamp-2">
                      {t.description}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {t.organization}
                      {t.matchedKeyword ? ` · ${t.matchedKeyword}` : ""}
                    </p>
                  </td>
                  <td className="text-sm">
                    {t.city || "—"}
                    {t.country ? `, ${t.country}` : ""}
                  </td>
                  <td className="text-sm">{t.closingAt || "—"}</td>
                  <td>
                    <span className="badge badge-amber">{t.relevanceScore}</span>
                  </td>
                  <td>
                    <span className="badge badge-navy">{t.pipelineStatus}</span>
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
