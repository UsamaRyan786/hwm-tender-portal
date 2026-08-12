import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Topbar } from "@/components/Topbar";
import { TenderActions } from "@/components/TenderActions";
import { canAssignTenders } from "@/lib/roles";

export default async function TenderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const tender = await prisma.tender.findUnique({
    where: { id },
    include: {
      notes: {
        include: { user: { select: { name: true, role: true } } },
        orderBy: { createdAt: "desc" },
      },
      assignments: {
        include: { user: { select: { name: true, role: true, email: true } } },
      },
    },
  });

  if (!tender) notFound();

  const users = await prisma.user.findMany({
    where: { active: true },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <Topbar title={tender.tenderNo} subtitle={tender.title} />
      <Link href="/tenders" className="mb-4 inline-block text-sm font-semibold text-brand">
        ← Back to tenders
      </Link>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="hwm-card space-y-4 p-6">
          <div className="flex flex-wrap gap-2">
            <span className="badge badge-green">{tender.pipelineStatus}</span>
            {tender.category ? (
              <span className="badge badge-slate">{tender.category}</span>
            ) : null}
            {tender.matchedKeyword
              ?.split(",")
              .map((k) => k.trim())
              .filter(Boolean)
              .map((k) => (
                <span key={k} className="badge badge-amber">
                  {k}
                </span>
              ))}
          </div>

          <p className="text-slate-700">{tender.description}</p>

          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              ["Organization", tender.organization],
              ["Department", tender.department],
              ["City", tender.city],
              ["Advertised", tender.advertisedAt],
              ["Closing", tender.closingAt],
              ["PPRA status", tender.statusPpraf],
              ["Type", tender.tenderType],
              ["Relevance score", String(tender.relevanceScore)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-mint/50 px-3 py-2">
                <dt className="text-xs uppercase tracking-wide text-slate-500">
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-navy">
                  {value || "—"}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap gap-2 pt-2">
            <a
              href={tender.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="hwm-btn hwm-btn-primary"
            >
              Open on PPRA
            </a>
            {tender.invoiceUrl ? (
              <a
                href={tender.invoiceUrl}
                target="_blank"
                rel="noreferrer"
                className="hwm-btn hwm-btn-ghost"
              >
                Invoice / docs
              </a>
            ) : null}
          </div>

          <div className="border-t border-line pt-4">
            <h3 className="font-display text-xl text-navy">Team notes</h3>
            <div className="mt-3 space-y-3">
              {tender.notes.length === 0 ? (
                <p className="text-sm text-slate-500">No notes yet.</p>
              ) : (
                tender.notes.map((n) => (
                  <div key={n.id} className="rounded-xl border border-line bg-white p-3">
                    <p className="text-sm text-slate-700">{n.body}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {n.user.name} · {n.user.role} ·{" "}
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <div className="space-y-5">
          <TenderActions
            tenderId={tender.id}
            currentStatus={tender.pipelineStatus}
            users={users}
            canAssign={canAssignTenders(session?.user.role)}
          />
          <section className="hwm-card p-5">
            <h3 className="font-display text-xl text-navy">Assignments</h3>
            <div className="mt-3 space-y-2">
              {tender.assignments.length === 0 ? (
                <p className="text-sm text-slate-500">Not assigned yet.</p>
              ) : (
                tender.assignments.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-line px-3 py-2 text-sm"
                  >
                    <p className="font-medium text-navy">{a.user.name}</p>
                    <p className="text-xs text-slate-500">
                      {a.user.role} · {a.user.email}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
