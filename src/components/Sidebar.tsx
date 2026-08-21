"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileSearch,
  Users,
  Megaphone,
  Wallet,
  Truck,
  BriefcaseBusiness,
  FolderKanban,
  Receipt,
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
    { href: "/projects", label: "Projects", icon: FolderKanban },
    { href: "/expenses", label: "My Expenses", icon: Receipt },
  ];

  if (role === "ADMIN") {
    return [
      ...common,
      { href: "/pipeline", label: "Bid Pipeline", icon: BriefcaseBusiness },
      { href: "/marketing", label: "Marketing", icon: Megaphone },
      { href: "/operations", label: "Operations", icon: Truck },
      { href: "/finance", label: "Finance Hub", icon: Wallet },
      { href: "/employees", label: "Employees", icon: Users },
    ];
  }
  if (role === "MARKETING") {
    return [
      ...common,
      { href: "/marketing", label: "1. Discover / Qualify", icon: Megaphone },
      { href: "/pipeline", label: "Opportunity Pipeline", icon: BriefcaseBusiness },
    ];
  }
  if (role === "FINANCE") {
    return [
      ...common,
      { href: "/finance", label: "4. Finance Hub", icon: Wallet },
      { href: "/pipeline", label: "Active Bids", icon: BriefcaseBusiness },
    ];
  }
  if (role === "OPERATIONS") {
    return [
      ...common,
      { href: "/operations", label: "5. Delivery Desk", icon: Truck },
      { href: "/pipeline", label: "Won / Active Jobs", icon: BriefcaseBusiness },
    ];
  }
  return [
    ...common,
    { href: "/pipeline", label: "3. My Bid Work", icon: BriefcaseBusiness },
  ];
};

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({ role, name }: Props) {
  const pathname = usePathname();
  const links = linksForRole(role);
  const initial = (name?.trim()?.charAt(0) || "?").toUpperCase();

  return (
    <aside className="sticky top-0 flex h-screen w-[240px] shrink-0 flex-col bg-[linear-gradient(180deg,#022d1f_0%,#003121_50%,#0e1d40_100%)] text-white">
      <div className="border-b border-white/10 px-4 py-5">
        <div className="flex items-center gap-2.5">
          <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-white">
            <Image
              src="/logo-mark.png"
              alt="Hygienic Waste Management"
              width={40}
              height={40}
              className="object-contain p-0.5"
              priority
            />
          </span>
          <div className="min-w-0">
            <p className="font-display text-base leading-tight">Hygienic</p>
            <p className="truncate text-[11px] text-white/70">Waste Management</p>
          </div>
        </div>
        <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-white/45">
          Company Portal
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-[#3a9e1e] font-medium text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={17} className="shrink-0" />
              <span className="truncate">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-4 py-4">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 text-sm font-semibold text-white">
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium leading-tight">{name}</p>
            <p className="truncate text-xs text-white/55">{ROLE_LABELS[role]}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
