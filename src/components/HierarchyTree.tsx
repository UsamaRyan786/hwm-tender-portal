import { roleLabel, type HierarchyNode } from "@/lib/hierarchy";

function NodeCard({ node, depth = 0 }: { node: HierarchyNode; depth?: number }) {
  return (
    <li>
      <div
        className="hwm-card flex items-start gap-3 p-3"
        style={{ marginLeft: Math.min(depth, 5) * 16 }}
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#003121] text-sm font-semibold text-white">
          {node.name.trim().charAt(0).toUpperCase() || "?"}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold text-navy">{node.name}</p>
            <span className="badge badge-navy">{roleLabel(node.role)}</span>
            {!node.active ? <span className="badge badge-slate">Inactive</span> : null}
          </div>
          <p className="truncate text-xs text-slate-500">{node.email}</p>
          <p className="mt-1 text-xs text-slate-600">
            {node.jobTitle || "Staff"}
            {node.department ? ` · ${node.department}` : ""}
            {node.phone ? ` · ${node.phone}` : ""}
          </p>
          {node.children.length > 0 ? (
            <p className="mt-1 text-[11px] font-medium uppercase tracking-wide text-brand">
              {node.children.length} direct report
              {node.children.length === 1 ? "" : "s"}
            </p>
          ) : null}
        </div>
      </div>
      {node.children.length > 0 ? (
        <ul className="mt-2 space-y-2 border-l border-line pl-0">
          {node.children.map((child) => (
            <NodeCard key={child.id} node={child} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function HierarchyTree({ roots }: { roots: HierarchyNode[] }) {
  if (roots.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-[#f8fdf9] px-4 py-8 text-center text-sm text-slate-500">
        No employees yet. Add your first team member with a reporting manager.
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {roots.map((node) => (
        <NodeCard key={node.id} node={node} />
      ))}
    </ul>
  );
}
