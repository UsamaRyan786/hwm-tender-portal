import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canManageUsers } from "@/lib/roles";
import { Topbar } from "@/components/Topbar";
import { CreateUserForm } from "./CreateUserForm";

export default async function UsersPage() {
  const session = await auth();
  if (!canManageUsers(session?.user.role)) redirect("/dashboard");

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      department: true,
      active: true,
      createdAt: true,
    },
  });

  return (
    <div>
      <Topbar
        title="User & portal access"
        subtitle="Create accounts for Admin, Marketing, Operations, Finance, and Bid Team."
      />

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <CreateUserForm />
        <section className="hwm-card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-xl text-navy">Active portals</h2>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="font-medium">{u.name}</td>
                    <td className="text-sm">{u.email}</td>
                    <td>
                      <span className="badge badge-navy">{u.role}</span>
                    </td>
                    <td className="text-sm">{u.department || "—"}</td>
                    <td>
                      <span
                        className={`badge ${u.active ? "badge-green" : "badge-slate"}`}
                      >
                        {u.active ? "Active" : "Disabled"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
