"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPENSE_CATEGORY_LABELS,
  monthlyNet,
  type ExpenseCategory,
} from "@/lib/business-flow";

type EmployeeRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string | null;
  jobTitle: string | null;
  employmentType: string;
  basicSalary: number;
  allowances: number;
  deductionsFixed: number;
  payCurrency: string;
  bankName: string | null;
  bankAccountLast4: string | null;
};

type PayrollRow = {
  id: string;
  employee: { id: string; name?: string; email?: string; role?: string } | null;
  periodYear: number;
  periodMonth: number;
  basicSalary: number;
  allowances: number;
  deductions: number;
  netPay: number;
  currency: string;
  status: string;
};

type ExpenseRow = {
  id: string;
  employee: { id: string; name?: string; role?: string; department?: string } | null;
  title: string;
  category: string;
  amount: number;
  currency: string;
  expenseDate: string;
  status: string;
  reviewNote?: string | null;
};

type BidRow = {
  id: string;
  tenderNo: string;
  title: string;
  pipelineStatus: string;
  closingAt: string | null;
  bidFeeAmount: number;
  bidSecurityAmount: number;
  bidFeeStatus: string;
  bidSecurityStatus: string;
  financeNotes: string | null;
};

type Tab = "overview" | "bids" | "salaries" | "payroll" | "expenses";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function money(n: number, currency = "PKR") {
  return `${currency} ${Number(n || 0).toLocaleString()}`;
}

export function FinanceHub({
  employees,
  payroll,
  expenses,
  bids,
  year,
  month,
}: {
  employees: EmployeeRow[];
  payroll: PayrollRow[];
  expenses: ExpenseRow[];
  bids: BidRow[];
  year: number;
  month: number;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [salaryDraft, setSalaryDraft] = useState<Record<string, Partial<EmployeeRow>>>(
    {},
  );
  const [bidDraft, setBidDraft] = useState<Record<string, Partial<BidRow>>>({});

  const payrollTotal = useMemo(
    () => payroll.reduce((s, p) => s + Number(p.netPay || 0), 0),
    [payroll],
  );
  const pendingExpenses = expenses.filter((e) => e.status === "PENDING");
  const pendingBidFees = bids.filter(
    (b) => b.bidFeeStatus === "PENDING" || b.bidSecurityStatus === "PENDING",
  );
  const salaryCost = useMemo(
    () =>
      employees.reduce(
        (s, e) =>
          s +
          monthlyNet({
            basicSalary: e.basicSalary,
            allowances: e.allowances,
            deductionsFixed: e.deductionsFixed,
          }),
        0,
      ),
    [employees],
  );

  async function generatePayroll() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/finance/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year, month }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage(`Payroll draft: ${data.created} created, ${data.skipped} already existed.`);
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function setPayrollStatus(payrollId: string, status: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/finance/payroll", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payrollId, status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function setExpenseStatus(claimId: string, status: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/finance/expenses", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claimId, status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveSalary(emp: EmployeeRow) {
    const draft = salaryDraft[emp.id] || {};
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/finance/employees", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: emp.id,
          employmentType: draft.employmentType ?? emp.employmentType,
          basicSalary: Number(draft.basicSalary ?? emp.basicSalary),
          allowances: Number(draft.allowances ?? emp.allowances),
          deductionsFixed: Number(draft.deductionsFixed ?? emp.deductionsFixed),
          bankName: draft.bankName ?? emp.bankName,
          bankAccountLast4: draft.bankAccountLast4 ?? emp.bankAccountLast4,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage(`Salary updated for ${emp.name}`);
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function saveBid(bid: BidRow) {
    const draft = bidDraft[bid.id] || {};
    setBusy(true);
    try {
      const res = await fetch("/api/finance/bid-controls", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenderId: bid.id,
          bidFeeAmount: Number(draft.bidFeeAmount ?? bid.bidFeeAmount),
          bidSecurityAmount: Number(
            draft.bidSecurityAmount ?? bid.bidSecurityAmount,
          ),
          bidFeeStatus: draft.bidFeeStatus ?? bid.bidFeeStatus,
          bidSecurityStatus: draft.bidSecurityStatus ?? bid.bidSecurityStatus,
          financeNotes: draft.financeNotes ?? bid.financeNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "bids", label: "Bid fees & securities" },
    { id: "salaries", label: "Employee salaries" },
    { id: "payroll", label: "Payroll run" },
    { id: "expenses", label: "Expense approvals" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              tab === t.id
                ? "bg-brand text-white"
                : "bg-white text-slate-600 ring-1 ring-line hover:bg-mint"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {message ? <p className="text-sm text-brand-dark">{message}</p> : null}

      {tab === "overview" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Monthly salary liability",
              value: money(salaryCost),
              hint: "From employee profiles",
            },
            {
              label: `Payroll net (${months[month - 1]} ${year})`,
              value: money(payrollTotal),
              hint: `${payroll.length} records`,
            },
            {
              label: "Pending expenses",
              value: pendingExpenses.length,
              hint: money(
                pendingExpenses.reduce((s, e) => s + Number(e.amount), 0),
              ),
            },
            {
              label: "Pending bid finance",
              value: pendingBidFees.length,
              hint: "Fees or securities awaiting action",
            },
          ].map((card) => (
            <div key={card.label} className="hwm-card p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {card.label}
              </p>
              <p className="mt-2 font-display text-2xl text-navy">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.hint}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "salaries" ? (
        <section className="hwm-card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-navy">Employee salary register</h2>
            <p className="text-xs text-slate-500">
              Set basic pay, allowances and fixed deductions per employee. Used to
              generate monthly payroll.
            </p>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Type</th>
                  <th>Basic</th>
                  <th>Allowances</th>
                  <th>Deductions</th>
                  <th>Net</th>
                  <th>Bank</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => {
                  const d = salaryDraft[emp.id] || {};
                  const basic = Number(d.basicSalary ?? emp.basicSalary);
                  const allow = Number(d.allowances ?? emp.allowances);
                  const ded = Number(d.deductionsFixed ?? emp.deductionsFixed);
                  return (
                    <tr key={emp.id}>
                      <td>
                        <p className="font-medium text-navy">{emp.name}</p>
                        <p className="text-xs text-slate-500">
                          {emp.role} · {emp.department || "—"}
                        </p>
                      </td>
                      <td>
                        <select
                          className="input py-1 text-xs"
                          value={String(d.employmentType ?? emp.employmentType)}
                          onChange={(e) =>
                            setSalaryDraft((s) => ({
                              ...s,
                              [emp.id]: {
                                ...s[emp.id],
                                employmentType: e.target.value,
                              },
                            }))
                          }
                        >
                          {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          className="input py-1 text-xs"
                          type="number"
                          value={basic}
                          onChange={(e) =>
                            setSalaryDraft((s) => ({
                              ...s,
                              [emp.id]: {
                                ...s[emp.id],
                                basicSalary: Number(e.target.value),
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <input
                          className="input py-1 text-xs"
                          type="number"
                          value={allow}
                          onChange={(e) =>
                            setSalaryDraft((s) => ({
                              ...s,
                              [emp.id]: {
                                ...s[emp.id],
                                allowances: Number(e.target.value),
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <input
                          className="input py-1 text-xs"
                          type="number"
                          value={ded}
                          onChange={(e) =>
                            setSalaryDraft((s) => ({
                              ...s,
                              [emp.id]: {
                                ...s[emp.id],
                                deductionsFixed: Number(e.target.value),
                              },
                            }))
                          }
                        />
                      </td>
                      <td className="text-sm font-semibold text-navy">
                        {money(
                          monthlyNet({
                            basicSalary: basic,
                            allowances: allow,
                            deductionsFixed: ded,
                          }),
                          emp.payCurrency,
                        )}
                      </td>
                      <td>
                        <input
                          className="input mb-1 py-1 text-xs"
                          placeholder="Bank"
                          value={String(d.bankName ?? emp.bankName ?? "")}
                          onChange={(e) =>
                            setSalaryDraft((s) => ({
                              ...s,
                              [emp.id]: { ...s[emp.id], bankName: e.target.value },
                            }))
                          }
                        />
                        <input
                          className="input py-1 text-xs"
                          placeholder="Last 4"
                          maxLength={4}
                          value={String(
                            d.bankAccountLast4 ?? emp.bankAccountLast4 ?? "",
                          )}
                          onChange={(e) =>
                            setSalaryDraft((s) => ({
                              ...s,
                              [emp.id]: {
                                ...s[emp.id],
                                bankAccountLast4: e.target.value,
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="hwm-btn hwm-btn-primary px-3 py-1 text-xs"
                          disabled={busy}
                          onClick={() => saveSalary(emp)}
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "payroll" ? (
        <section className="hwm-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 className="font-semibold text-navy">
                Payroll — {months[month - 1]} {year}
              </h2>
              <p className="text-xs text-slate-500">
                Generate drafts from salary profiles, then approve and mark paid.
              </p>
            </div>
            <button
              type="button"
              className="hwm-btn hwm-btn-primary"
              disabled={busy}
              onClick={generatePayroll}
            >
              {busy ? "Working…" : "Generate payroll drafts"}
            </button>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Basic</th>
                  <th>Allowances</th>
                  <th>Deductions</th>
                  <th>Net</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payroll.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No payroll records for this month yet.
                    </td>
                  </tr>
                ) : (
                  payroll.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <p className="font-medium text-navy">
                          {p.employee?.name || "—"}
                        </p>
                        <p className="text-xs text-slate-500">{p.employee?.role}</p>
                      </td>
                      <td>{money(p.basicSalary, p.currency)}</td>
                      <td>{money(p.allowances, p.currency)}</td>
                      <td>{money(p.deductions, p.currency)}</td>
                      <td className="font-semibold">{money(p.netPay, p.currency)}</td>
                      <td>
                        <span className="badge badge-navy">{p.status}</span>
                      </td>
                      <td className="space-x-1">
                        {p.status === "DRAFT" ? (
                          <button
                            type="button"
                            className="text-xs font-semibold text-brand"
                            onClick={() => setPayrollStatus(p.id, "APPROVED")}
                          >
                            Approve
                          </button>
                        ) : null}
                        {p.status === "APPROVED" ? (
                          <button
                            type="button"
                            className="text-xs font-semibold text-brand"
                            onClick={() => setPayrollStatus(p.id, "PAID")}
                          >
                            Mark paid
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "expenses" ? (
        <section className="hwm-card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-navy">Employee expense claims</h2>
            <p className="text-xs text-slate-500">
              Approve or reject claims submitted by staff (fuel, travel, site
              supplies, bid documents, etc.).
            </p>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Claim</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-500">
                      No expense claims yet.
                    </td>
                  </tr>
                ) : (
                  expenses.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <p className="font-medium text-navy">
                          {e.employee?.name || "—"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {e.employee?.department || e.employee?.role}
                        </p>
                      </td>
                      <td className="text-sm">{e.title}</td>
                      <td className="text-sm">
                        {EXPENSE_CATEGORY_LABELS[e.category as ExpenseCategory] ||
                          e.category}
                      </td>
                      <td className="font-semibold">
                        {money(e.amount, e.currency)}
                      </td>
                      <td className="text-sm">
                        {e.expenseDate
                          ? new Date(e.expenseDate).toLocaleDateString()
                          : "—"}
                      </td>
                      <td>
                        <span className="badge badge-slate">{e.status}</span>
                      </td>
                      <td className="space-x-2">
                        {e.status === "PENDING" ? (
                          <>
                            <button
                              type="button"
                              className="text-xs font-semibold text-brand"
                              onClick={() => setExpenseStatus(e.id, "APPROVED")}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="text-xs font-semibold text-red-600"
                              onClick={() => setExpenseStatus(e.id, "REJECTED")}
                            >
                              Reject
                            </button>
                          </>
                        ) : null}
                        {e.status === "APPROVED" ? (
                          <button
                            type="button"
                            className="text-xs font-semibold text-brand"
                            onClick={() => setExpenseStatus(e.id, "PAID")}
                          >
                            Mark paid
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "bids" ? (
        <section className="hwm-card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-semibold text-navy">Bid fees & securities</h2>
            <p className="text-xs text-slate-500">
              Track tender participation costs before Operations takes over won
              work.
            </p>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Tender</th>
                  <th>Fee</th>
                  <th>Fee status</th>
                  <th>Security</th>
                  <th>Security status</th>
                  <th>Notes</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {bids.map((b) => {
                  const d = bidDraft[b.id] || {};
                  return (
                    <tr key={b.id}>
                      <td>
                        <a
                          href={`/tenders/${b.id}`}
                          className="font-semibold text-brand"
                        >
                          {b.tenderNo}
                        </a>
                        <p className="text-xs text-slate-600">{b.title}</p>
                        <p className="text-xs text-slate-400">
                          {b.pipelineStatus} · {b.closingAt || "—"}
                        </p>
                      </td>
                      <td>
                        <input
                          className="input py-1 text-xs"
                          type="number"
                          value={Number(d.bidFeeAmount ?? b.bidFeeAmount)}
                          onChange={(e) =>
                            setBidDraft((s) => ({
                              ...s,
                              [b.id]: {
                                ...s[b.id],
                                bidFeeAmount: Number(e.target.value),
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <select
                          className="input py-1 text-xs"
                          value={String(d.bidFeeStatus ?? b.bidFeeStatus)}
                          onChange={(e) =>
                            setBidDraft((s) => ({
                              ...s,
                              [b.id]: { ...s[b.id], bidFeeStatus: e.target.value },
                            }))
                          }
                        >
                          <option value="NOT_REQUIRED">Not required</option>
                          <option value="PENDING">Pending</option>
                          <option value="PAID">Paid</option>
                          <option value="WAIVED">Waived</option>
                        </select>
                      </td>
                      <td>
                        <input
                          className="input py-1 text-xs"
                          type="number"
                          value={Number(
                            d.bidSecurityAmount ?? b.bidSecurityAmount,
                          )}
                          onChange={(e) =>
                            setBidDraft((s) => ({
                              ...s,
                              [b.id]: {
                                ...s[b.id],
                                bidSecurityAmount: Number(e.target.value),
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <select
                          className="input py-1 text-xs"
                          value={String(
                            d.bidSecurityStatus ?? b.bidSecurityStatus,
                          )}
                          onChange={(e) =>
                            setBidDraft((s) => ({
                              ...s,
                              [b.id]: {
                                ...s[b.id],
                                bidSecurityStatus: e.target.value,
                              },
                            }))
                          }
                        >
                          <option value="NOT_REQUIRED">Not required</option>
                          <option value="PENDING">Pending</option>
                          <option value="SUBMITTED">Submitted</option>
                          <option value="RELEASED">Released</option>
                          <option value="FORFEITED">Forfeited</option>
                        </select>
                      </td>
                      <td>
                        <input
                          className="input py-1 text-xs"
                          value={String(d.financeNotes ?? b.financeNotes ?? "")}
                          onChange={(e) =>
                            setBidDraft((s) => ({
                              ...s,
                              [b.id]: {
                                ...s[b.id],
                                financeNotes: e.target.value,
                              },
                            }))
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="hwm-btn hwm-btn-primary px-3 py-1 text-xs"
                          disabled={busy}
                          onClick={() => saveBid(b)}
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
