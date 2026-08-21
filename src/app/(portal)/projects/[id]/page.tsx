import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Project } from "@/models/Project";
import { User } from "@/models/User";
import { Topbar } from "@/components/Topbar";
import { ProjectForm } from "@/components/ProjectForm";
import { ProjectUpdateForm } from "@/components/ProjectUpdateForm";
import { DeleteProjectButton } from "@/components/DeleteProjectButton";
import {
  PROJECT_TYPE_LABELS,
  PROJECT_TYPES,
  canManageProjects,
  emptyProjectForm,
  toDateInput,
} from "@/lib/projects";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  await connectDB();

  const project = await Project.findById(id)
    .populate("managerId", "name role email")
    .populate("memberIds", "name role email")
    .populate("createdBy", "name role")
    .lean();

  if (!project) notFound();

  const canEdit = canManageProjects(session?.user.role);
  const users = await User.find({ active: true })
    .select("name role")
    .sort({ name: 1 })
    .lean();

  const manager = project.managerId as
    | { _id?: unknown; name?: string; role?: string; email?: string }
    | null;
  const members = (project.memberIds || []) as Array<{
    _id?: unknown;
    name?: string;
    role?: string;
    email?: string;
  }>;
  const createdBy = project.createdBy as { name?: string; role?: string } | null;
  const typeKey = (project.projectType ||
    "OTHER") as (typeof PROJECT_TYPES)[number];

  const initial = {
    ...emptyProjectForm(),
    name: project.name || "",
    projectCode: project.projectCode || "",
    description: project.description || "",
    scope: project.scope || "",
    client: project.client || "",
    clientContact: project.clientContact || "",
    clientEmail: project.clientEmail || "",
    clientPhone: project.clientPhone || "",
    location: project.location || "",
    city: project.city || "",
    projectType: project.projectType || "WASTE_COLLECTION",
    priority: project.priority || "MEDIUM",
    status: project.status || "PLANNING",
    startDate: toDateInput(project.startDate),
    endDate: toDateInput(project.endDate),
    budget: project.budget != null ? String(project.budget) : "",
    spent: project.spent != null ? String(project.spent) : "0",
    currency: project.currency || "PKR",
    contractValue:
      project.contractValue != null ? String(project.contractValue) : "",
    managerId: manager?._id ? String(manager._id) : "",
    memberIds: members.map((m) => String(m._id)),
    linkedTenderNo: project.linkedTenderNo || "",
    notes: project.notes || "",
  };

  const updates = [...(project.updates || [])].reverse();

  return (
    <div>
      <Topbar title="Project details" compact />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft size={15} />
          Back to projects
        </Link>
        <div className="flex flex-wrap gap-2">
          {canEdit ? (
            <Link href="/projects/new" className="hwm-btn hwm-btn-primary">
              Add another project
            </Link>
          ) : null}
          {session?.user.role === "ADMIN" ? (
            <DeleteProjectButton projectId={String(project._id)} />
          ) : null}
        </div>
      </div>

      <section className="hwm-card mb-5 overflow-hidden">
        <div className="border-b border-line bg-[#f3faf5] px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {project.projectCode ? (
              <span className="rounded-md bg-navy px-2.5 py-1 font-mono text-xs font-semibold text-white">
                {project.projectCode}
              </span>
            ) : null}
            <span className="badge badge-green">{project.status}</span>
            <span className="badge badge-amber">{project.priority || "MEDIUM"}</span>
            <span className="badge badge-slate">
              {PROJECT_TYPE_LABELS[typeKey] || project.projectType}
            </span>
          </div>
          <h2 className="mt-3 font-display text-2xl text-navy">{project.name}</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            {project.description || "No description provided."}
          </p>
        </div>

        <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Client", project.client],
            ["Contact", project.clientContact],
            ["Email", project.clientEmail],
            ["Phone", project.clientPhone],
            ["City", project.city],
            ["Location", project.location],
            [
              "Start",
              project.startDate
                ? new Date(project.startDate).toLocaleDateString()
                : "—",
            ],
            [
              "End",
              project.endDate
                ? new Date(project.endDate).toLocaleDateString()
                : "—",
            ],
            [
              "Budget",
              project.budget != null
                ? `${project.currency || "PKR"} ${Number(project.budget).toLocaleString()}`
                : "—",
            ],
            [
              "Spent",
              `${project.currency || "PKR"} ${Number(project.spent || 0).toLocaleString()}`,
            ],
            [
              "Contract value",
              project.contractValue != null
                ? `${project.currency || "PKR"} ${Number(project.contractValue).toLocaleString()}`
                : "—",
            ],
            ["Linked tender", project.linkedTenderNo || "—"],
            ["Manager", manager?.name || "—"],
            ["Created by", createdBy?.name || "—"],
          ].map(([label, value]) => (
            <div
              key={label as string}
              className="rounded-xl border border-line bg-white px-3.5 py-3"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {label}
              </p>
              <p className="mt-1 break-words text-sm font-medium text-navy">
                {(value as string) || "—"}
              </p>
            </div>
          ))}
        </div>

        {project.scope ? (
          <div className="border-t border-line px-5 py-4 sm:px-6">
            <h3 className="text-sm font-semibold text-navy">Scope of work</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
              {project.scope}
            </p>
          </div>
        ) : null}

        <div className="border-t border-line px-5 py-4 sm:px-6">
          <h3 className="text-sm font-semibold text-navy">Team members</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {members.length === 0 ? (
              <p className="text-sm text-slate-500">No members assigned</p>
            ) : (
              members.map((m) => (
                <span key={String(m._id)} className="badge badge-navy">
                  {m.name} · {m.role}
                </span>
              ))
            )}
          </div>
        </div>
      </section>

      <div className="mb-5 grid gap-5 xl:grid-cols-[1fr_340px]">
        <section className="hwm-card p-5">
          <h3 className="text-base font-semibold text-navy">Activity updates</h3>
          <div className="mt-3 space-y-2">
            {updates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-line bg-[#f8fdf9] px-4 py-6 text-center text-sm text-slate-500">
                No updates yet.
              </div>
            ) : (
              updates.map((u) => (
                <div
                  key={String(u._id)}
                  className="rounded-xl border border-line px-3.5 py-3"
                >
                  <p className="text-sm text-slate-700">{u.body}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {u.userName || "User"} ·{" "}
                    {u.createdAt
                      ? new Date(u.createdAt).toLocaleString()
                      : ""}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {canEdit ? (
          <section className="hwm-card p-5">
            <h3 className="mb-3 text-base font-semibold text-navy">
              Post update
            </h3>
            <ProjectUpdateForm projectId={String(project._id)} />
          </section>
        ) : null}
      </div>

      {canEdit ? (
        <div>
          <h3 className="mb-3 font-display text-xl text-navy">Edit project</h3>
          <ProjectForm
            mode="edit"
            projectId={String(project._id)}
            initial={initial}
            users={users.map((u) => ({
              id: String(u._id),
              name: u.name,
              role: u.role,
            }))}
            submitLabel="Save project changes"
          />
        </div>
      ) : (
        <div className="hwm-card p-5 text-sm text-slate-600">
          You can view this project. Only Admin, Operations, or Marketing can
          edit fields.
        </div>
      )}
    </div>
  );
}
