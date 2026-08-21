"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function AdminSignupForm({ requiresInvite }: { requiresInvite: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    department: "Management",
    jobTitle: "Administrator",
    inviteCode: "",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Signup failed");

      const login = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });
      if (login?.error) {
        router.push("/login");
        return;
      }
      router.push("/employees");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {(
        [
          ["name", "Full name", "text"],
          ["email", "Work email", "email"],
          ["password", "Password (min 6)", "password"],
          ["phone", "Phone", "tel"],
          ["jobTitle", "Job title", "text"],
          ["department", "Department", "text"],
        ] as const
      ).map(([key, label, type]) => (
        <label key={key} className="block text-sm">
          <span className="mb-1 block text-slate-600">{label}</span>
          <input
            className="input"
            type={type}
            value={form[key]}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            required={key === "name" || key === "email" || key === "password"}
          />
        </label>
      ))}

      {requiresInvite ? (
        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">Admin invite code</span>
          <input
            className="input"
            value={form.inviteCode}
            onChange={(e) =>
              setForm((f) => ({ ...f, inviteCode: e.target.value }))
            }
            required
          />
        </label>
      ) : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button type="submit" className="hwm-btn hwm-btn-primary w-full" disabled={loading}>
        {loading ? "Creating admin…" : "Create admin account"}
      </button>
    </form>
  );
}
