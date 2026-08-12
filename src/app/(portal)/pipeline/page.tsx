import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Topbar } from "@/components/Topbar";
import { PIPELINE_STATUSES } from "@/lib/roles";

export default async function PipelinePage() {
  const session = await auth();
  const role = session!.user.role;

  const tenders = await prisma.tender.findMany({
    where:
      role === "ADMIN" || role === "MARKETING"
        ? { pipelineStatus: { not: "SKIPPED" } }
        : {
            OR: [
              { assignments: { some: { userId: session!.user.id } } },
              {
                pipelineStatus: {
                  in:
                    role === "FINANCE"
                      ? ["INTERESTED", "BIDDING", "SUBMITTED"]
                      : role === "OPERATIONS"
                        ? ["WON", "BIDDING", "SUBMITTED"]
                        : ["REVIEWING", "INTERESTED", "BIDDING", "SUBMITTED"],
                },
              },
            ],
          },
    include: {
      assignments: {
        include: { user: { select: { name: true, role: true } } },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <Topbar
        title="Bid pipeline"
        subtitle="Track opportunities from discovery through award across departments."
      />

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {PIPELINE_STATUSES.filter((s) => s !== "SKIPPED" && s !== "LOST").map(
          (status) => {
            const items = tenders.filter((t) => t.pipelineStatus === status);
            return (
              <section key={status} className="hwm-card p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    {status}
                  </h2>
                  <span className="badge badge-green">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.length === 0 ? (
                    <p className="text-xs text-slate-400">No items</p>
                  ) : (
                    items.slice(0, 6).map((t) => (
                      <Link
                        key={t.id}
                        href={`/tenders/${t.id}`}
                        className="block rounded-xl border border-line bg-white px-3 py-2 hover:border-brand"
                      >
                        <p className="text-xs font-semibold text-brand">{t.tenderNo}</p>
                        <p className="line-clamp-2 text-sm text-navy">{t.title}</p>
                      </Link>
                    ))
                  )}
                </div>
              </section>
            );
          },
        )}
      </div>
    </div>
  );
}
