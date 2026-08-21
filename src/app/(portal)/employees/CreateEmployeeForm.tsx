"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROLE_LABELS } from "@/lib/roles";
import { DEPARTMENT_OPTIONS, EMPLOYEE_ROLES } from "@/lib/hierarchy";
import { EMPLOYMENT_TYPES, EMPLOYMENT_TYPE_LABELS } from "@/lib/business-flow";

type ManagerOption = {
  id: string;
  name: string;
  role: string;
};

export function CreateEmployeeForm({ managers }: { managers: ManagerOption[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "BID_TEAM",
    department: "Business Development",
    jobTitle: "",
    phone: "",
    managerId: managers[0]?.id || "",
    employmentType: "FULL_TIME",
    basicSalary: "",
    allowances: "",
    deductionsFixed: "",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          basicSalary: Number(form.basicSalary || 0),
          allowances: Number(form.allowances || 0),
          deductionsFixed: Number(form.deductionsFixed || 0),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create employee");
      const notifyNote =
        data.notification?.mode === "smtp"
          ? "Welcome email delivered."
          : "Welcome email logged to server console (configure SMTP to send real email).";
      setMessage(
        `Added ${data.user.name} (${data.user.role}). Login link + temporary password sent. ${notifyNote}`,
      );
      setForm((f) => ({
        ...f,
        name: "",
        email: "",
        password: "",
        jobTitle: "",
        phone: "",
        role: "BID_TEAM",
        basicSalary: "",
        allowances: "",
        deductionsFixed: "",
      }));
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="hwm-card space-y-3 p-5">
      <div>
        <h2 className="text-base font-semibold text-navy">Add employee</h2>
        <p className="mt-1 text-xs text-slate-500">
          Employee gets an email with login link + temporary password, and must
          set a permanent password on first login. Phone is required for OTP
          reset.
        </p>
      </div>

      {(
        [
          ["name", "Full name", "text"],
          ["email", "Email", "email"],
          ["password", "Temporary password", "password"],
          ["jobTitle", "Job title", "text"],
          ["phone", "Phone", "tel"],
        ] as const
      ).map(([key, label, type]) => (
        <label key={key} className="block text-sm">
          <span className="mb-1 block text-xs font-medium text-slate-500">
            {label}
          </span>
          <input
            className="input"
            type={type}
            value={form[key]}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            required={["name", "email", "password", "phone"].includes(key)}
            placeholder={
              key === "phone" ? "+92 3XX XXXXXXX" : key === "password" ? "Temp password" : undefined
            }
          />
        </label>
      ))}

      <label className="block text-sm">
        <span className="mb-1 block text-xs font-medium text-slate-500">Role</span>
        <select
          className="input"
          value={form.role}
          onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
        >
          {EMPLOYEE_ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
          <option value="ADMIN">Administrator (additional)</option>
        </select>
      </label>

      <label className="block text-sm">
        <span className="mb-1 block text-xs font-medium text-slate-500">
          Department
        </span>
        <select
          className="input"
          value={form.department}
          onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
        >
          {DEPARTMENT_OPTIONS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm">
        <span className="mb-1 block text-xs font-medium text-slate-500">
          Reports to (manager)
        </span>
        <select
          className="input"
          value={form.managerId}
          onChange={(e) => setForm((f) => ({ ...f, managerId: e.target.value }))}
          required
        >
          <option value="">Select manager</option>
          {managers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.role})
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm">
        <span className="mb-1 block text-xs font-medium text-slate-500">
          Employment type
        </span>
        <select
          className="input"
          value={form.employmentType}
          onChange={(e) =>
            setForm((f) => ({ ...f, employmentType: e.target.value }))
          }
        >
          {EMPLOYMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {EMPLOYMENT_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </label>

      {(
        [
          ["basicSalary", "Basic salary (PKR)"],
          ["allowances", "Allowances (PKR)"],
          ["deductionsFixed", "Fixed deductions (PKR)"],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="block text-sm">
          <span className="mb-1 block text-xs font-medium text-slate-500">
            {label}
          </span>
          <input
            className="input"
            type="number"
            min={0}
            value={form[key]}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            placeholder="0"
          />
        </label>
      ))}

      <button type="submit" className="hwm-btn hwm-btn-primary w-full" disabled={loading}>
        {loading ? "Adding…" : "Add employee"}
      </button>
      {message ? <p className="text-xs text-slate-600">{message}</p> : null}
    </form>
  );
}
