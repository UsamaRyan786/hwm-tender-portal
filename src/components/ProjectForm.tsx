"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  PROJECT_TYPE_LABELS,
  PROJECT_TYPES,
  projectPayload,
  type ProjectFormValues,
} from "@/lib/projects";

type UserOption = { id: string; name: string; role: string };

export function ProjectForm({
  mode,
  projectId,
  initial,
  users,
  submitLabel,
}: {
  mode: "create" | "edit";
  projectId?: string;
  initial: ProjectFormValues;
  users: UserOption[];
  submitLabel: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProjectFormValues>(initial);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function set<K extends keyof ProjectFormValues>(
    key: K,
    value: ProjectFormValues[K],
  ) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleMember(id: string) {
    setForm((f) => ({
      ...f,
      memberIds: f.memberIds.includes(id)
        ? f.memberIds.filter((x) => x !== id)
        : [...f.memberIds, id],
    }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const url =
        mode === "create" ? "/api/projects" : `/api/projects/${projectId}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(projectPayload(form)),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      if (mode === "create") {
        router.push(`/projects/${data.project.id}`);
      } else {
        setMessage("Project saved");
        router.refresh();
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="hwm-card space-y-3 p-5">
        <h3 className="text-base font-semibold text-navy">Basic information</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Project name *
            </span>
            <input
              className="input"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              required
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Project code
            </span>
            <input
              className="input"
              value={form.projectCode}
              onChange={(e) => set("projectCode", e.target.value)}
              placeholder="HWM-PRJ-001"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Project type
            </span>
            <select
              className="input"
              value={form.projectType}
              onChange={(e) => set("projectType", e.target.value)}
            >
              {PROJECT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {PROJECT_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Status
            </span>
            <select
              className="input"
              value={form.status}
              onChange={(e) => set("status", e.target.value)}
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Priority
            </span>
            <select
              className="input"
              value={form.priority}
              onChange={(e) => set("priority", e.target.value)}
            >
              {PROJECT_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Description
            </span>
            <textarea
              className="input min-h-[80px]"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Scope of work
            </span>
            <textarea
              className="input min-h-[80px]"
              value={form.scope}
              onChange={(e) => set("scope", e.target.value)}
              placeholder="Sites covered, frequency, deliverables…"
            />
          </label>
        </div>
      </section>

      <section className="hwm-card space-y-3 p-5">
        <h3 className="text-base font-semibold text-navy">Client & location</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["client", "Client / organization"],
              ["clientContact", "Contact person"],
              ["clientEmail", "Contact email"],
              ["clientPhone", "Contact phone"],
              ["city", "City"],
              ["location", "Full address / site"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block text-sm">
              <span className="mb-1 block text-xs font-medium text-slate-500">
                {label}
              </span>
              <input
                className="input"
                type={key === "clientEmail" ? "email" : "text"}
                value={form[key]}
                onChange={(e) => set(key, e.target.value)}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="hwm-card space-y-3 p-5">
        <h3 className="text-base font-semibold text-navy">Schedule & finance</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Start date
            </span>
            <input
              className="input"
              type="date"
              value={form.startDate}
              onChange={(e) => set("startDate", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              End date
            </span>
            <input
              className="input"
              type="date"
              value={form.endDate}
              onChange={(e) => set("endDate", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Budget
            </span>
            <input
              className="input"
              type="number"
              min="0"
              value={form.budget}
              onChange={(e) => set("budget", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Spent so far
            </span>
            <input
              className="input"
              type="number"
              min="0"
              value={form.spent}
              onChange={(e) => set("spent", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Contract value
            </span>
            <input
              className="input"
              type="number"
              min="0"
              value={form.contractValue}
              onChange={(e) => set("contractValue", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Currency
            </span>
            <select
              className="input"
              value={form.currency}
              onChange={(e) => set("currency", e.target.value)}
            >
              {["PKR", "USD", "EUR"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-500">
              Linked tender number
            </span>
            <input
              className="input"
              value={form.linkedTenderNo}
              onChange={(e) => set("linkedTenderNo", e.target.value)}
              placeholder="TS00000…"
            />
          </label>
        </div>
      </section>

      <section className="hwm-card space-y-3 p-5">
        <h3 className="text-base font-semibold text-navy">Team</h3>
        <label className="block text-sm">
          <span className="mb-1 block text-xs font-medium text-slate-500">
            Project manager
          </span>
          <select
            className="input"
            value={form.managerId}
            onChange={(e) => set("managerId", e.target.value)}
          >
            <option value="">Select manager</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
        </label>
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Team members</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {users.map((u) => (
              <label
                key={u.id}
                className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={form.memberIds.includes(u.id)}
                  onChange={() => toggleMember(u.id)}
                />
                <span>
                  {u.name}{" "}
                  <span className="text-xs text-slate-500">({u.role})</span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <label className="block text-sm">
          <span className="mb-1 block text-xs font-medium text-slate-500">
            Internal notes
          </span>
          <textarea
            className="input min-h-[72px]"
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="hwm-btn hwm-btn-primary"
          disabled={loading}
        >
          {loading ? "Saving…" : submitLabel}
        </button>
        {message ? <p className="text-sm text-slate-600">{message}</p> : null}
      </div>
    </form>
  );
}
