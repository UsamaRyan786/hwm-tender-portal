import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { canManageUsers } from "@/lib/roles";
import { buildHierarchy, roleLabel } from "@/lib/hierarchy";
import { Topbar } from "@/components/Topbar";
import { HierarchyTree } from "@/components/HierarchyTree";
import { CreateEmployeeForm } from "./CreateEmployeeForm";

export default async function EmployeesPage() {
  const session = await auth();
  if (!canManageUsers(session?.user.role)) redirect("/dashboard");

  await connectDB();
  const usersRaw = await User.find().sort({ role: 1, name: 1 }).lean();
  const users = usersRaw.map((u) => ({
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    department: u.department || null,
    jobTitle: u.jobTitle || null,
    phone: u.phone || null,
    managerId: u.managerId ? String(u.managerId) : null,
    active: Boolean(u.active),
    basicSalary: Number(u.basicSalary || 0),
    allowances: Number(u.allowances || 0),
  }));

  const byId = new Map(users.map((u) => [u.id, u]));
  const roots = buildHierarchy(users);
  const managers = users
    .filter((u) => u.active)
    .map((u) => ({ id: u.id, name: u.name, role: u.role }));

  return (
    <div>
      <Topbar
        title="Employees & payroll profiles"
        subtitle="Admin: add staff with reporting lines and starting salary. Finance manages ongoing payroll in Finance Hub."
      />

      <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
        <CreateEmployeeForm managers={managers} />

        <div className="space-y-5">
          <section className="hwm-card p-5">
            <h2 className="text-base font-semibold text-navy">Org hierarchy</h2>
            <p className="mt-1 text-xs text-slate-500">
              Top-down reporting structure from MongoDB employee records.
            </p>
            <div className="mt-4">
              <HierarchyTree roots={roots} />
            </div>
          </section>

          <section className="hwm-card overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-base font-semibold text-navy">All employees</h2>
            </div>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Reports to</th>
                    <th>Monthly pay</th>
                    <th>Contact</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <p className="font-medium text-navy">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.jobTitle || "—"}</p>
                      </td>
                      <td>
                        <span className="badge badge-navy">{roleLabel(u.role)}</span>
                      </td>
                      <td className="text-sm">{u.department || "—"}</td>
                      <td className="text-sm">
                        {u.managerId ? byId.get(u.managerId)?.name || "—" : "—"}
                      </td>
                      <td className="text-sm font-medium text-navy">
                        PKR{" "}
                        {(
                          Number(u.basicSalary || 0) + Number(u.allowances || 0)
                        ).toLocaleString()}
                      </td>
                      <td className="text-sm">
                        <p>{u.email}</p>
                        <p className="text-xs text-slate-500">{u.phone || ""}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
