"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

const demos = [
  { role: "Admin", email: "admin@hygienicwastemanagement.com", password: "admin123" },
  {
    role: "Marketing",
    email: "marketing@hygienicwastemanagement.com",
    password: "market123",
  },
  { role: "Operations", email: "ops@hygienicwastemanagement.com", password: "ops12345" },
  {
    role: "Finance",
    email: "finance@hygienicwastemanagement.com",
    password: "finance123",
  },
  { role: "Bid Team", email: "bids@hygienicwastemanagement.com", password: "bids1234" },
];

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const passwordChanged = searchParams.get("passwordChanged") === "1";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password");
      return;
    }
    // Middleware sends users with temporary passwords to /change-password
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block text-sm">
        <span className="mb-1 block text-slate-600">Email</span>
        <input
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-slate-600">Password</span>
        <input
          className="input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      {passwordChanged ? (
        <p className="rounded-lg bg-mint px-3 py-2 text-sm text-brand-dark">
          Password updated. Sign in with your new permanent password.
        </p>
      ) : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button type="submit" className="hwm-btn hwm-btn-primary w-full" disabled={loading}>
        {loading ? "Signing in…" : "Enter portal"}
      </button>

      <p className="text-center text-sm text-slate-600">
        <Link href="/forgot-password" className="font-semibold text-brand">
          Forgot password?
        </Link>
      </p>
      <p className="text-center text-sm text-slate-600">
        Need an admin account?{" "}
        <Link href="/signup" className="font-semibold text-brand">
          Admin signup
        </Link>
      </p>

      <div className="rounded-xl border border-line bg-mint/60 p-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-dark">
          Demo portals
        </p>
        <div className="flex flex-wrap gap-2">
          {demos.map((d) => (
            <button
              key={d.email}
              type="button"
              className="badge badge-green cursor-pointer"
              onClick={() => {
                setEmail(d.email);
                setPassword(d.password);
              }}
            >
              {d.role}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
