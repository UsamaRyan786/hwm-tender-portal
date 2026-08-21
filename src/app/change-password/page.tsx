import { redirect } from "next/navigation";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { ChangePasswordForm } from "./ChangePasswordForm";

export default async function ChangePasswordPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#022d1f_0%,#003121_40%,#0e1d40_100%)]" />
      <div className="relative w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <Image
            src="/logo-mark.png"
            alt="Hygienic Waste Management"
            width={40}
            height={40}
            className="rounded-lg"
          />
          <div>
            <p className="text-sm font-semibold text-brand">
              Hygienic Waste Management
            </p>
            <h1 className="font-display text-2xl text-navy">
              Set permanent password
            </h1>
          </div>
        </div>
        <p className="mb-6 text-sm text-slate-600">
          Signed in as <strong>{session.user.email}</strong>. Replace your
          temporary password before using the portal.
        </p>
        <ChangePasswordForm />
      </div>
    </main>
  );
}
