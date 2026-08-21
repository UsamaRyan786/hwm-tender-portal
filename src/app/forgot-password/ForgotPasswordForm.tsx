"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Step = "EMAIL" | "EMAIL_CODE" | "PHONE_OTP" | "NEW_PASSWORD";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("EMAIL");
  const [email, setEmail] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneMasked, setPhoneMasked] = useState("");
  const [emailMasked, setEmailMasked] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function requestEmailCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/password/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setEmailMasked(data.emailMasked || email);
      setPhoneMasked(data.phoneMasked || "");
      setMessage(data.message);
      setStep("EMAIL_CODE");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function verifyEmailCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/password/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: emailCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setPhoneMasked(data.phoneMasked || phoneMasked);
      setMessage(data.message);
      setStep("PHONE_OTP");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function verifyPhoneOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/password/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: phoneOtp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setResetToken(data.resetToken);
      setMessage(data.message);
      setStep("NEW_PASSWORD");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      router.push("/login?passwordChanged=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 text-xs">
        {(
          [
            ["EMAIL", "1. Email"],
            ["EMAIL_CODE", "2. Email code"],
            ["PHONE_OTP", "3. Phone OTP"],
            ["NEW_PASSWORD", "4. New password"],
          ] as const
        ).map(([key, label]) => (
          <span
            key={key}
            className={`badge ${step === key ? "badge-green" : "badge-slate"}`}
          >
            {label}
          </span>
        ))}
      </div>

      {step === "EMAIL" ? (
        <form onSubmit={requestEmailCode} className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">Work email</span>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="hwm-btn hwm-btn-primary w-full" disabled={loading}>
            {loading ? "Sending…" : "Send email verification code"}
          </button>
        </form>
      ) : null}

      {step === "EMAIL_CODE" ? (
        <form onSubmit={verifyEmailCode} className="space-y-3">
          <p className="text-sm text-slate-600">
            Enter the code sent to <strong>{emailMasked || email}</strong>
          </p>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">Email verification code</span>
            <input
              className="input tracking-[0.3em]"
              value={emailCode}
              onChange={(e) => setEmailCode(e.target.value)}
              inputMode="numeric"
              maxLength={6}
              required
            />
          </label>
          <button type="submit" className="hwm-btn hwm-btn-primary w-full" disabled={loading}>
            {loading ? "Verifying…" : "Verify email & send phone OTP"}
          </button>
        </form>
      ) : null}

      {step === "PHONE_OTP" ? (
        <form onSubmit={verifyPhoneOtp} className="space-y-3">
          <p className="text-sm text-slate-600">
            Enter the OTP sent to phone <strong>{phoneMasked || "****"}</strong>
          </p>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">Phone OTP</span>
            <input
              className="input tracking-[0.3em]"
              value={phoneOtp}
              onChange={(e) => setPhoneOtp(e.target.value)}
              inputMode="numeric"
              maxLength={6}
              required
            />
          </label>
          <button type="submit" className="hwm-btn hwm-btn-primary w-full" disabled={loading}>
            {loading ? "Verifying…" : "Verify phone OTP"}
          </button>
        </form>
      ) : null}

      {step === "NEW_PASSWORD" ? (
        <form onSubmit={resetPassword} className="space-y-3">
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">New password</span>
            <input
              className="input"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">Confirm password</span>
            <input
              className="input"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>
          <button type="submit" className="hwm-btn hwm-btn-primary w-full" disabled={loading}>
            {loading ? "Saving…" : "Set new password"}
          </button>
        </form>
      ) : null}

      {message ? <p className="text-sm text-brand-dark">{message}</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <p className="text-xs text-slate-500">
        Without SMTP/Twilio configured, codes are printed in the server console for
        development.
      </p>
    </div>
  );
}
