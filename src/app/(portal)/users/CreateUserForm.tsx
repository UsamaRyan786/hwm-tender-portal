"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROLES, ROLE_LABELS } from "@/lib/roles";

export function CreateUserForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "BID_TEAM",
    department: "",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create user");
      setMessage(`Created ${data.user.email}`);
      setForm({
        name: "",
        email: "",
        password: "",
        role: "BID_TEAM",
        department: "",
      });
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="hwm-card space-y-3 p-5">
      <h2 className="font-display text-xl text-navy">Create user</h2>
      {(
        [
          ["name", "Full name"],
          ["email", "Email"],
          ["password", "Temporary password"],
          ["department", "Department"],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="block text-sm">
          <span className="mb-1 block text-slate-600">{label}</span>
          <input
            className="input"
            type={key === "password" ? "password" : key === "email" ? "email" : "text"}
            value={form[key]}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            required={key !== "department"}
          />
        </label>
      ))}
      <label className="block text-sm">
        <span className="mb-1 block text-slate-600">Portal role</span>
        <select
          className="input"
          value={form.role}
          onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
        >
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="hwm-btn hwm-btn-primary" disabled={loading}>
        {loading ? "Creating…" : "Create portal user"}
      </button>
      {message ? <p className="text-xs text-slate-600">{message}</p> : null}
    </form>
  );
}
