"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ProjectUpdateForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updateNote: note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setNote("");
      setMessage("Update posted");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <textarea
        className="input min-h-[72px]"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Post a progress update for this project…"
      />
      <button
        type="submit"
        className="hwm-btn hwm-btn-primary"
        disabled={loading || !note.trim()}
      >
        {loading ? "Posting…" : "Post update"}
      </button>
      {message ? <p className="text-xs text-slate-600">{message}</p> : null}
    </form>
  );
}
