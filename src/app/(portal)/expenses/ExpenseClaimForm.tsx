"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  type ExpenseCategory,
} from "@/lib/business-flow";

type Claim = {
  id: string;
  title: string;
  category: string;
  amount: number;
  currency: string;
  expenseDate: string;
  description?: string | null;
  status: string;
  reviewNote?: string | null;
};

export function ExpenseClaimForm({ initialClaims }: { initialClaims: Claim[] }) {
  const router = useRouter();
  const [claims, setClaims] = useState(initialClaims);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    category: "FUEL",
    amount: "",
    expenseDate: new Date().toISOString().slice(0, 10),
    description: "",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/finance/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          category: form.category,
          amount: Number(form.amount),
          expenseDate: form.expenseDate,
          description: form.description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setMessage("Expense claim submitted for Finance approval.");
      setForm({
        title: "",
        category: "FUEL",
        amount: "",
        expenseDate: new Date().toISOString().slice(0, 10),
        description: "",
      });
      const list = await fetch("/api/finance/expenses?mine=1").then((r) =>
        r.json(),
      );
      setClaims(
        (list.claims || []).map(
          (c: {
            id: string;
            title: string;
            category: string;
            amount: number;
            currency: string;
            expenseDate: string;
            description?: string;
            status: string;
            reviewNote?: string;
          }) => ({
            id: c.id,
            title: c.title,
            category: c.category,
            amount: c.amount,
            currency: c.currency,
            expenseDate: c.expenseDate,
            description: c.description,
            status: c.status,
            reviewNote: c.reviewNote,
          }),
        ),
      );
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
      <form onSubmit={onSubmit} className="hwm-card space-y-3 p-5">
        <div>
          <h2 className="text-base font-semibold text-navy">Submit expense</h2>
          <p className="mt-1 text-xs text-slate-500">
            Claim work-related costs. Finance will approve and settle.
          </p>
        </div>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500">Title</span>
          <input
            className="input"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            required
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500">Category</span>
          <select
            className="input"
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {EXPENSE_CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500">Amount (PKR)</span>
          <input
            className="input"
            type="number"
            min={0}
            step="1"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            required
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500">Expense date</span>
          <input
            className="input"
            type="date"
            value={form.expenseDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, expenseDate: e.target.value }))
            }
            required
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-xs text-slate-500">Notes</span>
          <textarea
            className="input min-h-[80px]"
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
          />
        </label>
        <button type="submit" className="hwm-btn hwm-btn-primary w-full" disabled={loading}>
          {loading ? "Submitting…" : "Submit claim"}
        </button>
        {message ? <p className="text-xs text-slate-600">{message}</p> : null}
      </form>

      <section className="hwm-card overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold text-navy">My claims</h2>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {claims.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No claims submitted yet.
                  </td>
                </tr>
              ) : (
                claims.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <p className="font-medium text-navy">{c.title}</p>
                      {c.reviewNote ? (
                        <p className="text-xs text-slate-500">{c.reviewNote}</p>
                      ) : null}
                    </td>
                    <td className="text-sm">
                      {EXPENSE_CATEGORY_LABELS[c.category as ExpenseCategory] ||
                        c.category}
                    </td>
                    <td className="font-semibold">
                      {c.currency} {Number(c.amount).toLocaleString()}
                    </td>
                    <td className="text-sm">
                      {c.expenseDate
                        ? new Date(c.expenseDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>
                      <span className="badge badge-slate">{c.status}</span>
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
