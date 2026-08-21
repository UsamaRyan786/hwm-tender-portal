import Image from "next/image";
import Link from "next/link";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#022d1f_0%,#003121_40%,#0e1d40_100%)]" />
      <div className="relative w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl">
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
            <h1 className="font-display text-2xl text-navy">Forgot password</h1>
          </div>
        </div>
        <p className="mb-6 text-sm text-slate-600">
          Reset requires <strong>email verification code</strong>, then{" "}
          <strong>phone OTP</strong>, then a new password.
        </p>
        <ForgotPasswordForm />
        <p className="mt-6 text-center text-sm text-slate-600">
          Remembered it?{" "}
          <Link href="/login" className="font-semibold text-brand">
            Back to login
          </Link>
        </p>
      </div>
    </main>
  );
}
