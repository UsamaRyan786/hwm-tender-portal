"use client";

import { signOut } from "next-auth/react";
import { ExternalLink, LogOut } from "lucide-react";

type Props = {
  title: string;
  subtitle?: string;
  compact?: boolean;
};

export function Topbar({ title, subtitle, compact }: Props) {
  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
      <div className="min-w-0 flex-1">
        <h1
          className={`font-display text-navy ${
            compact ? "text-2xl" : "text-[1.75rem] leading-tight sm:text-3xl"
          }`}
        >
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
            {subtitle}
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <a
          href="https://www.hygienicwastemanagement.com/"
          target="_blank"
          rel="noreferrer"
          className="hwm-btn hwm-btn-ghost !px-3 !py-2 text-xs sm:text-sm"
        >
          <ExternalLink size={14} />
          <span className="hidden sm:inline">Company Site</span>
          <span className="sm:hidden">Site</span>
        </a>
        <a
          href="https://epms.ppra.gov.pk/public/tenders/active-tenders"
          target="_blank"
          rel="noreferrer"
          className="hwm-btn hwm-btn-ghost !px-3 !py-2 text-xs sm:text-sm"
        >
          <ExternalLink size={14} />
          PPRA
        </a>
        <button
          type="button"
          className="hwm-btn hwm-btn-secondary !px-3 !py-2 text-xs sm:text-sm"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </header>
  );
}
