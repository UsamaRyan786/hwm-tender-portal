"use client";

import { signOut } from "next-auth/react";
import { ExternalLink, LogOut } from "lucide-react";

type Props = {
  title: string;
  subtitle?: string;
};

export function Topbar({ title, subtitle }: Props) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl text-navy">{title}</h1>
        {subtitle ? (
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{subtitle}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href="https://www.hygienicwastemanagement.com/"
          target="_blank"
          rel="noreferrer"
          className="hwm-btn hwm-btn-ghost"
        >
          <ExternalLink size={16} />
          Company Site
        </a>
        <a
          href="https://epms.ppra.gov.pk/public/tenders/active-tenders"
          target="_blank"
          rel="noreferrer"
          className="hwm-btn hwm-btn-ghost"
        >
          <ExternalLink size={16} />
          PPRA EPMS
        </a>
        <button
          type="button"
          className="hwm-btn hwm-btn-secondary"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </header>
  );
}
