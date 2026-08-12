"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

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
  const [email, setEmail] = useState(demos[0].email);
  const [password, setPassword] = useState(demos[0].password);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button type="submit" className="hwm-btn hwm-btn-primary w-full" disabled={loading}>
        {loading ? "Signing in…" : "Enter portal"}
      </button>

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
