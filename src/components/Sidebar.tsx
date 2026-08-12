"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileSearch,
  Users,
  Megaphone,
  Wallet,
  Truck,
  BriefcaseBusiness,
  Leaf,
} from "lucide-react";
import type { Role } from "@/lib/roles";
import { ROLE_LABELS } from "@/lib/roles";

type Props = {
  role: Role;
  name?: string | null;
};

const linksForRole = (role: Role) => {
  const common = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/tenders", label: "Tenders", icon: FileSearch },
  ];

  if (role === "ADMIN") {
    return [
      ...common,
      { href: "/pipeline", label: "Bid Pipeline", icon: BriefcaseBusiness },
      { href: "/marketing", label: "Marketing", icon: Megaphone },
      { href: "/users", label: "Users", icon: Users },
    ];
  }
  if (role === "MARKETING") {
    return [
      ...common,
      { href: "/marketing", label: "Marketing Hub", icon: Megaphone },
      { href: "/pipeline", label: "Opportunity Pipeline", icon: BriefcaseBusiness },
    ];
  }
  if (role === "FINANCE") {
    return [
      ...common,
      { href: "/finance", label: "Finance Desk", icon: Wallet },
      { href: "/pipeline", label: "Active Bids", icon: BriefcaseBusiness },
    ];
  }
  if (role === "OPERATIONS") {
    return [
      ...common,
      { href: "/operations", label: "Operations", icon: Truck },
      { href: "/pipeline", label: "Assigned Jobs", icon: BriefcaseBusiness },
    ];
  }
  return [
    ...common,
    { href: "/pipeline", label: "My Pipeline", icon: BriefcaseBusiness },
  ];
};

export function Sidebar({ role, name }: Props) {
  const pathname = usePathname();
  const links = linksForRole(role);

  return (
    <aside className="flex h-full w-[260px] flex-col border-r border-line bg-[linear-gradient(180deg,#022d1f_0%,#003121_45%,#0e1d40_100%)] text-white">
      <div className="border-b border-white/10 px-5 py-6">
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#3a9e1e]">
            <Leaf size={20} />
          </span>
          <div>
            <p className="font-display text-lg leading-tight">Hygienic</p>
            <p className="text-xs text-white/70">Waste Management</p>
          </div>
        </div>
        <p className="text-xs text-white/60">Tender Intelligence Portal</p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {links.map((link) => {
          const active =
            pathname === link.href || pathname.startsWith(`${link.href}/`);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-[#3a9e1e] text-white shadow-lg shadow-black/20"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-5 py-4 text-sm">
        <p className="font-medium">{name}</p>
        <p className="text-xs text-white/60">{ROLE_LABELS[role]}</p>
      </div>
    </aside>
  );
}
