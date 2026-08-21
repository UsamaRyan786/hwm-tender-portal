import type { Role } from "./roles";
import { ROLE_LABELS } from "./roles";

/** Roles that only an Admin can create as employees */
export const EMPLOYEE_ROLES = [
  "MARKETING",
  "OPERATIONS",
  "FINANCE",
  "BID_TEAM",
] as const;

export type EmployeeRole = (typeof EMPLOYEE_ROLES)[number];

export const DEPARTMENT_OPTIONS = [
  "Management",
  "Marketing",
  "Operations",
  "Finance",
  "Business Development",
  "Human Resources",
  "IT",
] as const;

/** Suggested reporting level (lower = higher in org) */
export const ROLE_LEVEL: Record<Role, number> = {
  ADMIN: 0,
  MARKETING: 1,
  OPERATIONS: 1,
  FINANCE: 1,
  BID_TEAM: 2,
};

export type HierarchyNode = {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string | null;
  jobTitle: string | null;
  phone: string | null;
  active: boolean;
  children: HierarchyNode[];
};

export function buildHierarchy(
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    department: string | null;
    jobTitle: string | null;
    phone: string | null;
    managerId: string | null;
    active: boolean;
  }>,
): HierarchyNode[] {
  const map = new Map<string, HierarchyNode>();
  for (const u of users) {
    map.set(u.id, {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
      jobTitle: u.jobTitle,
      phone: u.phone,
      active: u.active,
      children: [],
    });
  }

  const roots: HierarchyNode[] = [];
  for (const u of users) {
    const node = map.get(u.id)!;
    if (u.managerId && map.has(u.managerId) && u.managerId !== u.id) {
      map.get(u.managerId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortNodes = (nodes: HierarchyNode[]) => {
    nodes.sort((a, b) => {
      const la = ROLE_LEVEL[a.role as Role] ?? 9;
      const lb = ROLE_LEVEL[b.role as Role] ?? 9;
      if (la !== lb) return la - lb;
      return a.name.localeCompare(b.name);
    });
    nodes.forEach((n) => sortNodes(n.children));
  };
  sortNodes(roots);
  return roots;
}

export function roleLabel(role: string) {
  return ROLE_LABELS[role as Role] || role;
}
