"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PIPELINE_STATUSES } from "@/lib/roles";

type UserOption = { id: string; name: string; role: string };

export function TenderActions({
  tenderId,
  currentStatus,
  users,
  canAssign,
}: {
  tenderId: string;
  currentStatus: string;
  users: UserOption[];
  canAssign: boolean;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState("");
  const [assignUserId, setAssignUserId] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/tenders/${tenderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pipelineStatus: status,
          note: note || undefined,
          assignUserId: assignUserId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setNote("");
      setAssignUserId("");
      setMsg("Changes saved");
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="hwm-card space-y-3 p-5">
      <h3 className="text-base font-semibold text-navy">Update & assign</h3>
      <label className="block text-sm">
        <span className="mb-1 block text-xs font-medium text-slate-500">
          Pipeline status
        </span>
        <select
          className="input"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {PIPELINE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      {canAssign ? (
        <label className="block text-sm">
          <span className="mb-1 block text-xs font-medium text-slate-500">
            Assign to teammate
          </span>
          <select
            className="input"
            value={assignUserId}
            onChange={(e) => setAssignUserId(e.target.value)}
          >
            <option value="">Select user</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="block text-sm">
        <span className="mb-1 block text-xs font-medium text-slate-500">
          Add note
        </span>
        <textarea
          className="input min-h-[88px] resize-y"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Internal comment for your team…"
        />
      </label>
      <button
        type="button"
        className="hwm-btn hwm-btn-primary w-full"
        onClick={save}
        disabled={saving}
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
      {msg ? <p className="text-xs text-slate-600">{msg}</p> : null}
    </div>
  );
}
