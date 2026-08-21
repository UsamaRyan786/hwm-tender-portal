import Link from "next/link";
import { Plus } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Project } from "@/models/Project";
import { Topbar } from "@/components/Topbar";
import { StatCards } from "@/components/StatCards";
import {
  PROJECT_TYPE_LABELS,
  PROJECT_TYPES,
  canManageProjects,
} from "@/lib/projects";

export default async function ProjectsPage() {
  const session = await auth();
  await connectDB();

  const canCreate = canManageProjects(session?.user.role);

  const filter =
    session?.user.role === "ADMIN"
      ? {}
      : {
          $or: [
            { createdBy: session!.user.id },
            { managerId: session!.user.id },
            { memberIds: session!.user.id },
          ],
        };

  const projects = await Project.find(filter)
    .sort({ updatedAt: -1 })
    .populate("managerId", "name")
    .lean();

  const active = projects.filter((p) => p.status === "ACTIVE").length;
  const planning = projects.filter((p) => p.status === "PLANNING").length;
  const completed = projects.filter((p) => p.status === "COMPLETED").length;

  return (
    <div>
      <Topbar
        title="Projects"
        subtitle="Open any project for full details, team, budget, and updates."
      />

      <div className="mb-5">
        <StatCards
          stats={[
            { label: "Total", value: projects.length },
            { label: "Active", value: active },
            { label: "Planning", value: planning },
            { label: "Completed", value: completed },
          ]}
        />
      </div>

      {canCreate ? (
        <div className="mb-5">
          <Link href="/projects/new" className="hwm-btn hwm-btn-primary">
            <Plus size={16} />
            Add new project
          </Link>
        </div>
      ) : null}

      <section className="hwm-card overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold text-navy">All projects</h2>
          <p className="text-xs text-slate-500">Click a project to open it</p>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Project</th>
                <th>Type</th>
                <th>Client / City</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Manager</th>
                <th>Budget</th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No projects yet.{" "}
                    {canCreate ? (
                      <Link href="/projects/new" className="font-semibold text-brand">
                        Create the first one
                      </Link>
                    ) : (
                      "Ask Admin to add one."
                    )}
                  </td>
                </tr>
              ) : (
                projects.map((p) => {
                  const manager = p.managerId as
                    | { name?: string }
                    | string
                    | null;
                  const managerName =
                    manager && typeof manager === "object"
                      ? manager.name
                      : "—";
                  const typeKey = (p.projectType ||
                    "OTHER") as (typeof PROJECT_TYPES)[number];
                  return (
                    <tr key={String(p._id)} className="cursor-pointer">
                      <td>
                        <Link
                          href={`/projects/${String(p._id)}`}
                          className="block"
                        >
                          <p className="font-semibold text-brand hover:underline">
                            {p.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {p.projectCode || "No code"} ·{" "}
                            {p.linkedTenderNo || "No tender link"}
                          </p>
                        </Link>
                      </td>
                      <td className="text-sm">
                        <Link href={`/projects/${String(p._id)}`}>
                          {PROJECT_TYPE_LABELS[typeKey] || p.projectType}
                        </Link>
                      </td>
                      <td className="text-sm">
                        <Link href={`/projects/${String(p._id)}`}>
                          {p.client || "—"}
                          <br />
                          <span className="text-slate-500">
                            {p.city || p.location || ""}
                          </span>
                        </Link>
                      </td>
                      <td>
                        <Link href={`/projects/${String(p._id)}`}>
                          <span className="badge badge-green">{p.status}</span>
                        </Link>
                      </td>
                      <td>
                        <Link href={`/projects/${String(p._id)}`}>
                          <span className="badge badge-amber">
                            {p.priority || "MEDIUM"}
                          </span>
                        </Link>
                      </td>
                      <td className="text-sm">
                        <Link href={`/projects/${String(p._id)}`}>
                          {managerName}
                        </Link>
                      </td>
                      <td className="text-sm">
                        <Link href={`/projects/${String(p._id)}`}>
                          {p.budget != null
                            ? `${p.currency || "PKR"} ${Number(p.budget).toLocaleString()}`
                            : "—"}
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
