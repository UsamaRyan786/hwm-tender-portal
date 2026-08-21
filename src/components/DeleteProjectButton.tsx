"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DeleteProjectButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onDelete() {
    if (!confirm("Delete this project permanently?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      router.push("/projects");
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      className="hwm-btn hwm-btn-ghost text-red-700"
      onClick={onDelete}
      disabled={loading}
    >
      {loading ? "Deleting…" : "Delete project"}
    </button>
  );
}
