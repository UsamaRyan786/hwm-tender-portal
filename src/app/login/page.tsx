import { Suspense } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const session = await auth();
  if (session) redirect("/dashboard");

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#022d1f_0%,#003121_40%,#0e1d40_100%)]" />
      <div className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_20%_20%,#3a9e1e_0%,transparent_35%),radial-gradient(circle_at_80%_10%,#ffa500_0%,transparent_25%)]" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/95 shadow-2xl lg:grid-cols-2">
        <section className="hidden bg-[linear-gradient(160deg,#022d1f,#003121_55%,#0e1d40)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="mb-5 inline-flex items-center gap-3 rounded-2xl bg-white/95 px-3 py-2">
              <Image
                src="/logo-mark.png"
                alt="Hygienic Waste Management"
                width={44}
                height={44}
                className="object-contain"
                priority
              />
              <div className="text-[#003121]">
                <p className="text-sm font-semibold leading-tight">Hygienic</p>
                <p className="text-xs leading-tight">Waste Management</p>
              </div>
            </div>
            <p className="text-sm uppercase tracking-[0.25em] text-[#9be07f]">
              Official company portal
            </p>
            <h1 className="mt-4 font-display text-4xl leading-tight">
              Tender Portal for waste & cleaning opportunities
            </h1>
            <p className="mt-4 text-sm text-white/75">
              Pulls active tenders from PPRA EPMS, filters for waste management
              relevance, and routes work to Admin, Marketing, Operations,
              Finance, and Bid teams.
            </p>
          </div>
          <div className="space-y-2 text-sm text-white/70">
            <p>Brand colors from hygienicwastemanagement.com</p>
            <p>Source: epms.ppra.gov.pk active tenders</p>
          </div>
        </section>

        <section className="p-8 sm:p-10">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Image
              src="/logo-mark.png"
              alt="Hygienic Waste Management"
              width={40}
              height={40}
              className="rounded-lg object-contain"
              priority
            />
            <div>
              <p className="text-sm font-semibold text-brand">Hygienic Waste Management</p>
              <h1 className="font-display text-2xl text-navy">Tender Portal</h1>
            </div>
          </div>
          <h2 className="font-display text-2xl text-navy">Sign in to your portal</h2>
          <p className="mt-2 text-sm text-slate-600">
            Use your department credentials to open the matching workspace.
          </p>
          <div className="mt-8">
            <Suspense fallback={<p className="text-sm text-slate-500">Loading…</p>}>
              <LoginForm />
            </Suspense>
          </div>
        </section>
      </div>
    </main>
  );
}
