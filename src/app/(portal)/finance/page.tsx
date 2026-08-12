import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Topbar } from "@/components/Topbar";
import { StatCards } from "@/components/StatCards";

export default async function FinancePage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN" && session?.user.role !== "FINANCE") {
    redirect("/dashboard");
  }

  const tenders = await prisma.tender.findMany({
    where: {
      pipelineStatus: { in: ["INTERESTED", "BIDDING", "SUBMITTED"] },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <Topbar
        title="Finance desk"
        subtitle="Monitor tenders that may need bid securities, fee payments, or cost review."
      />

      <StatCards
        stats={[
          {
            label: "Needs financial review",
            value: tenders.length,
            hint: "INTERESTED / BIDDING / SUBMITTED",
          },
          {
            label: "Bidding stage",
            value: tenders.filter((t) => t.pipelineStatus === "BIDDING").length,
          },
          {
            label: "Submitted",
            value: tenders.filter((t) => t.pipelineStatus === "SUBMITTED").length,
          },
          {
            label: "Reminder",
            value: "Check PPRA",
            hint: "Confirm tender fee & security on source notice",
          },
        ]}
      />

      <section className="hwm-card mt-6 overflow-hidden">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Tender</th>
                <th>Closing</th>
                <th>Pipeline</th>
                <th>PPRA link</th>
              </tr>
            </thead>
            <tbody>
              {tenders.map((t) => (
                <tr key={t.id}>
                  <td>
                    <Link
                      href={`/tenders/${t.id}`}
                      className="font-semibold text-brand"
                    >
                      {t.tenderNo}
                    </Link>
                    <p className="text-sm text-slate-600">{t.title}</p>
                  </td>
                  <td className="text-sm">{t.closingAt || "—"}</td>
                  <td>
                    <span className="badge badge-navy">{t.pipelineStatus}</span>
                  </td>
                  <td>
                    <a
                      href={t.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-brand"
                    >
                      Open notice
                    </a>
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
