import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Tender } from "@/models/Tender";
import { User } from "@/models/User";
import { PayrollRecord } from "@/models/PayrollRecord";
import { ExpenseClaim } from "@/models/ExpenseClaim";
import { canManageFinance } from "@/lib/roles";
import { COMPANY_FLOW_STAGES } from "@/lib/business-flow";
import { Topbar } from "@/components/Topbar";
import { FinanceHub } from "./FinanceHub";

export default async function FinancePage() {
  const session = await auth();
  if (!canManageFinance(session?.user.role)) {
    redirect("/dashboard");
  }

  await connectDB();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const [employees, payroll, expenses, bids] = await Promise.all([
    User.find({ active: true }).sort({ name: 1 }).lean(),
    PayrollRecord.find({ periodYear: year, periodMonth: month })
      .populate("employeeId", "name email role department")
      .sort({ createdAt: -1 })
      .lean(),
    ExpenseClaim.find()
      .populate("employeeId", "name email role department")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
    Tender.find({
      pipelineStatus: {
        $in: ["INTERESTED", "BIDDING", "SUBMITTED", "WON"],
      },
    })
      .sort({ updatedAt: -1 })
      .limit(80)
      .lean(),
  ]);

  return (
    <div>
      <Topbar
        title="Finance hub"
        subtitle="Stage 4 — Fund & Control: bid fees/securities, employee salaries, payroll, and expense settlements."
      />

      <section className="hwm-card mb-5 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Company operating flow
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {COMPANY_FLOW_STAGES.map((stage) => (
            <div
              key={stage.id}
              className={`rounded-lg px-3 py-2 text-xs ${
                stage.id === "FUND"
                  ? "bg-brand text-white"
                  : "bg-mint text-brand-dark"
              }`}
            >
              <p className="font-semibold">{stage.label}</p>
              <p className="opacity-80">{stage.owner}</p>
            </div>
          ))}
        </div>
      </section>

      <FinanceHub
        year={year}
        month={month}
        employees={employees.map((e) => ({
          id: String(e._id),
          name: e.name,
          email: e.email,
          role: e.role,
          department: e.department || null,
          jobTitle: e.jobTitle || null,
          employmentType: e.employmentType || "FULL_TIME",
          basicSalary: Number(e.basicSalary || 0),
          allowances: Number(e.allowances || 0),
          deductionsFixed: Number(e.deductionsFixed || 0),
          payCurrency: e.payCurrency || "PKR",
          bankName: e.bankName || null,
          bankAccountLast4: e.bankAccountLast4 || null,
        }))}
        payroll={payroll.map((r) => ({
          id: String(r._id),
          employee:
            r.employeeId && typeof r.employeeId === "object"
              ? {
                  id: String((r.employeeId as { _id: unknown })._id),
                  name: (r.employeeId as { name?: string }).name,
                  email: (r.employeeId as { email?: string }).email,
                  role: (r.employeeId as { role?: string }).role,
                }
              : null,
          periodYear: r.periodYear,
          periodMonth: r.periodMonth,
          basicSalary: r.basicSalary,
          allowances: r.allowances,
          deductions: r.deductions,
          netPay: r.netPay,
          currency: r.currency || "PKR",
          status: r.status,
        }))}
        expenses={expenses.map((c) => ({
          id: String(c._id),
          employee:
            c.employeeId && typeof c.employeeId === "object"
              ? {
                  id: String((c.employeeId as { _id: unknown })._id),
                  name: (c.employeeId as { name?: string }).name,
                  role: (c.employeeId as { role?: string }).role,
                  department: (c.employeeId as { department?: string }).department,
                }
              : null,
          title: c.title,
          category: c.category,
          amount: c.amount,
          currency: c.currency || "PKR",
          expenseDate: c.expenseDate
            ? new Date(c.expenseDate).toISOString()
            : "",
          status: c.status,
          reviewNote: c.reviewNote || null,
        }))}
        bids={bids.map((t) => ({
          id: String(t._id),
          tenderNo: t.tenderNo,
          title: t.title,
          pipelineStatus: t.pipelineStatus,
          closingAt: t.closingAt || null,
          bidFeeAmount: Number(t.bidFeeAmount || 0),
          bidSecurityAmount: Number(t.bidSecurityAmount || 0),
          bidFeeStatus: t.bidFeeStatus || "NOT_REQUIRED",
          bidSecurityStatus: t.bidSecurityStatus || "NOT_REQUIRED",
          financeNotes: t.financeNotes || null,
        }))}
      />
    </div>
  );
}
