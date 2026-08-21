import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  MapPin,
  Building2,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Tender } from "@/models/Tender";
import { User } from "@/models/User";
import { ensureTenderDetails, type TenderDetailPayload } from "@/lib/ppra";
import { Topbar } from "@/components/Topbar";
import { TenderActions } from "@/components/TenderActions";
import { RefreshDetailsButton } from "@/components/RefreshDetailsButton";
import { canAssignTenders } from "@/lib/roles";

function uniqueKeywords(raw?: string | null) {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const k = part.trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  return out.slice(0, 4);
}

function parseDetail(json: string | null | undefined): TenderDetailPayload | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as TenderDetailPayload;
  } catch {
    return null;
  }
}

export default async function TenderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  await connectDB();

  let tender = await Tender.findById(id).lean();
  if (!tender) notFound();

  try {
    await ensureTenderDetails(String(tender._id));
    tender = await Tender.findById(id).lean();
  } catch {
    // keep list-level data
  }

  if (!tender) notFound();

  const users = await User.find({ active: true })
    .select("name role")
    .sort({ name: 1 })
    .lean();

  const keywords = uniqueKeywords(tender.matchedKeyword);
  const detail = parseDetail(tender.detailJson);
  const documents =
    (detail?.documents?.length
      ? detail.documents
      : tender.invoiceUrl
        ? [{ label: "Invoice / docs", url: tender.invoiceUrl }]
        : []) || [];

  const officeAddress =
    detail?.fields?.["Office Address"] || detail?.fields?.["Address"] || null;
  const contactPerson = detail?.fields?.["Contact Person"] || null;
  const contactEmail = detail?.fields?.["Contact Email"] || null;
  const contactPhone = detail?.fields?.["Contact Phone"] || null;

  const notes = [...(tender.notes || [])].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
  );

  return (
    <div>
      <Topbar title="Tender details" compact />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/tenders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft size={15} />
          Back to tenders
        </Link>
        <RefreshDetailsButton tenderId={String(tender._id)} />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="hwm-card overflow-hidden">
            <div className="border-b border-line bg-[#f3faf5] px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-navy px-2.5 py-1 font-mono text-xs font-semibold text-white">
                  {tender.tenderNo}
                </span>
                <span className="badge badge-green">{tender.pipelineStatus}</span>
                {tender.category ? (
                  <span className="badge badge-slate">{tender.category}</span>
                ) : null}
                {keywords.map((k) => (
                  <span key={k} className="badge badge-amber">
                    {k}
                  </span>
                ))}
              </div>
              <h2 className="mt-3 font-display text-xl leading-snug text-navy sm:text-2xl">
                {tender.title}
              </h2>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                {tender.organization ? (
                  <span className="inline-flex items-center gap-1">
                    <Building2 size={13} />
                    {tender.organization}
                  </span>
                ) : null}
                {tender.city ? (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={13} />
                    {tender.city}
                    {tender.country ? `, ${tender.country}` : ""}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="space-y-5 px-5 py-5 sm:px-6">
              {(detail?.description || tender.description) && (
                <div>
                  <h3 className="text-sm font-semibold text-navy">Description</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {detail?.description || tender.description}
                  </p>
                </div>
              )}

              {detail?.note ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <h3 className="text-sm font-semibold text-amber-900">Note</h3>
                  <p className="mt-1 text-sm text-amber-950/80">{detail.note}</p>
                </div>
              ) : null}

              {detail?.sections?.length ? (
                detail.sections.map((section) => (
                  <div key={section.title}>
                    <h3 className="mb-2 text-sm font-semibold text-navy">
                      {section.title}
                    </h3>
                    <dl className="grid gap-3 sm:grid-cols-2">
                      {Object.entries(section.fields).map(([label, value]) => (
                        <div
                          key={`${section.title}-${label}`}
                          className="rounded-xl border border-line bg-white px-3.5 py-3"
                        >
                          <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                            {label}
                          </dt>
                          <dd className="mt-1 break-words text-sm font-medium text-navy">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))
              ) : (
                <dl className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["Organization", tender.organization],
                    ["Department", tender.department],
                    ["City", tender.city],
                    ["Advertised", tender.advertisedAt],
                    ["Closing", tender.closingAt],
                    ["PPRA status", tender.statusPpraf],
                    ["Type", tender.tenderType || tender.category],
                    ["Relevance", `${tender.relevanceScore}/100`],
                  ].map(([label, value]) => (
                    <div
                      key={label as string}
                      className="rounded-xl border border-line bg-white px-3.5 py-3"
                    >
                      <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        {label}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-navy">
                        {(value as string) || "—"}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {(officeAddress || contactPerson || contactEmail || contactPhone) && (
                <div className="rounded-xl border border-line bg-[#f8fdf9] p-4">
                  <h3 className="text-sm font-semibold text-navy">
                    Contact & office
                  </h3>
                  <div className="mt-2 space-y-1 text-sm text-slate-700">
                    {officeAddress ? <p>{officeAddress}</p> : null}
                    {contactPerson ? <p>Person: {contactPerson}</p> : null}
                    {contactEmail ? <p>Email: {contactEmail}</p> : null}
                    {contactPhone ? <p>Phone: {contactPhone}</p> : null}
                  </div>
                </div>
              )}

              <div>
                <h3 className="mb-2 text-sm font-semibold text-navy">
                  Documents & links
                </h3>
                <div className="flex flex-wrap gap-2">
                  {documents.map((doc) => (
                    <a
                      key={doc.url + doc.label}
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="hwm-btn hwm-btn-ghost"
                    >
                      <FileText size={15} />
                      {doc.label}
                    </a>
                  ))}
                  <a
                    href={tender.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hwm-btn hwm-btn-primary"
                  >
                    <ExternalLink size={15} />
                    PPRA source (optional)
                  </a>
                </div>
              </div>
            </div>
          </section>

          <section className="hwm-card p-5">
            <h3 className="text-base font-semibold text-navy">Team notes</h3>
            <div className="mt-3 space-y-2">
              {notes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line bg-[#f8fdf9] px-4 py-6 text-center text-sm text-slate-500">
                  No notes yet. Add one from the panel on the right.
                </div>
              ) : (
                notes.map((n) => (
                  <div
                    key={String(n._id)}
                    className="rounded-xl border border-line bg-white px-3.5 py-3"
                  >
                    <p className="text-sm text-slate-700">{n.body}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {n.userName || "User"} · {n.userRole || ""} ·{" "}
                      {n.createdAt
                        ? new Date(n.createdAt).toLocaleString()
                        : ""}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-5">
          <TenderActions
            tenderId={String(tender._id)}
            currentStatus={tender.pipelineStatus || "NEW"}
            users={users.map((u) => ({
              id: String(u._id),
              name: u.name,
              role: u.role,
            }))}
            canAssign={canAssignTenders(session?.user.role)}
          />
          <section className="hwm-card p-5">
            <h3 className="text-base font-semibold text-navy">Assignments</h3>
            <div className="mt-3 space-y-2">
              {(tender.assignments || []).length === 0 ? (
                <div className="rounded-xl border border-dashed border-line bg-[#f8fdf9] px-3 py-5 text-center text-sm text-slate-500">
                  Not assigned yet
                </div>
              ) : (
                (tender.assignments || []).map((a: {
                  _id?: unknown;
                  userName?: string | null;
                  userRole?: string | null;
                  userEmail?: string | null;
                }) => (
                  <div
                    key={String(a._id)}
                    className="rounded-xl border border-line px-3 py-2.5 text-sm"
                  >
                    <p className="font-medium text-navy">{a.userName}</p>
                    <p className="text-xs text-slate-500">
                      {a.userRole} · {a.userEmail}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
