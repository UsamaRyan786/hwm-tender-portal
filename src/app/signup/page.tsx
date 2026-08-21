import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { AdminSignupForm } from "./AdminSignupForm";

export default async function SignupPage() {
  const session = await auth();
  if (session) redirect("/dashboard");

  await connectDB();
  const adminCount = await User.countDocuments({ role: "ADMIN" });
  const requiresInvite = adminCount > 0;
  const inviteConfigured = Boolean(process.env.ADMIN_SIGNUP_CODE);

  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#022d1f_0%,#003121_40%,#0e1d40_100%)]" />
      <div className="absolute inset-0 opacity-30 [background:radial-gradient(circle_at_20%_20%,#3a9e1e_0%,transparent_35%),radial-gradient(circle_at_80%_10%,#ffa500_0%,transparent_25%)]" />

      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-white p-8 shadow-2xl sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">
          Hygienic Waste Management
        </p>
        <h1 className="mt-2 font-display text-3xl text-navy">Admin signup</h1>
        <p className="mt-2 text-sm text-slate-600">
          Create the company Administrator account. After signup, only Admin can
          add Marketing, Operations, Finance, and Bid Team employees and set
          their reporting hierarchy.
        </p>

        {requiresInvite && !inviteConfigured ? (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            An admin already exists. Please sign in and add employees from the
            Employees page, or set <code>ADMIN_SIGNUP_CODE</code> in{" "}
            <code>.env</code> to allow another admin signup.
            <div className="mt-3">
              <Link href="/login" className="font-semibold text-brand">
                Go to login →
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <AdminSignupForm requiresInvite={requiresInvite} />
          </div>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
