import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Topbar } from "@/components/Topbar";
import { ProjectForm } from "@/components/ProjectForm";
import { canManageProjects, emptyProjectForm } from "@/lib/projects";

export default async function NewProjectPage() {
  const session = await auth();
  if (!canManageProjects(session?.user.role)) redirect("/projects");

  await connectDB();
  const users = await User.find({ active: true })
    .select("name role")
    .sort({ name: 1 })
    .lean();

  return (
    <div>
      <Topbar
        title="Add new project"
        subtitle="Fill in project fields — everything is saved to MongoDB."
        compact
      />
      <Link
        href="/projects"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
      >
        <ArrowLeft size={15} />
        Back to projects
      </Link>

      <ProjectForm
        mode="create"
        initial={emptyProjectForm(session!.user.id)}
        users={users.map((u) => ({
          id: String(u._id),
          name: u.name,
          role: u.role,
        }))}
        submitLabel="Create project"
      />
    </div>
  );
}
