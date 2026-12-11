"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { NeoButton, NeoInput } from "@/components/Neo";
import { PasswordInput } from "@/components/PasswordInput";
import { CAFE_MEDIA } from "@/lib/media";
import { saveStaffSession } from "@/lib/staff-session";

type Mode = "login" | "forgot-email" | "forgot-reset";

function friendlyError(raw: unknown, fallback: string) {
  const message = typeof raw === "string" ? raw : "";
  if (
    !message ||
    /is not a function|TURBOPACK|TypeError|ReferenceError|Cannot read|Internal Server/i.test(
      message,
    )
  ) {
    return fallback;
  }
  return message;
}

export default function StaffLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  function goLogin() {
    setMode("login");
    setError("");
    setNotice("");
    setNewPassword("");
    setConfirmPassword("");
    setPassword("");
  }

  function goForgot() {
    setMode("forgot-email");
    setError("");
    setNotice("");
    setPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  async function onLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      saveStaffSession(data.user);
      router.push("/staff");
    } catch {
      setError("Could not sign in. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onCheckEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Enter your email.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/staff/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "check", email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(friendlyError(data.error, "No staff account with that email"));
        return;
      }
      setMode("forgot-reset");
    } catch {
      setError("Could not verify email. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onResetPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/staff/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "reset", email, password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(friendlyError(data.error, "Could not reset password. Please try again."));
        return;
      }
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMode("login");
      setNotice("Password updated. Sign in with your new password.");
    } catch {
      setError("Could not reset password. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="join-page">
      <div className="join-hero">
        <Image src={CAFE_MEDIA.espresso} alt="" fill className="cover" priority sizes="55vw" />
        <div className="join-hero-shade" />
        <div className="join-hero-copy">
          <span className="eyebrow" style={{ color: "var(--gold-300)" }}>Staff portal</span>
          <div className="h-display h-xl" style={{ marginTop: "0.6rem" }}>Lunar Cafe</div>
        </div>
      </div>
      <div className="join-panel">
        {mode === "login" && (
          <>
            <h1 className="h-display h-lg">Welcome back</h1>
            <p className="muted">Sign in to manage orders, tables and the kitchen.</p>
            <form onSubmit={onLogin} style={{ display: "grid", gap: "1rem", marginTop: "1.4rem" }}>
              <NeoInput
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
              <PasswordInput
                label="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              {notice && (
                <p className="form-success-line" role="status">
                  {notice}
                </p>
              )}
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <NeoButton type="submit" disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </NeoButton>
            </form>
            <button
              type="button"
              className="muted"
              style={{
                marginTop: "0.9rem",
                background: "none",
                border: 0,
                padding: 0,
                textAlign: "left",
                cursor: "pointer",
                fontSize: "0.85rem",
                textDecoration: "underline",
              }}
              onClick={goForgot}
            >
              Forgot password?
            </button>
          </>
        )}

        {mode === "forgot-email" && (
          <>
            <h1 className="h-display h-lg">Forgot password</h1>
            <p className="muted">Enter your staff email. We’ll only continue if it’s on the team list.</p>
            <form
              onSubmit={onCheckEmail}
              style={{ display: "grid", gap: "1rem", marginTop: "1.4rem" }}
            >
              <NeoInput
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <NeoButton type="submit" disabled={busy}>
                {busy ? "Checking…" : "Continue"}
              </NeoButton>
              <NeoButton type="button" variant="ghost" onClick={goLogin} disabled={busy}>
                Back to sign in
              </NeoButton>
            </form>
          </>
        )}

        {mode === "forgot-reset" && (
          <>
            <h1 className="h-display h-lg">Set new password</h1>
            <p className="muted">Choose a new password for {email}.</p>
            <form
              onSubmit={onResetPassword}
              style={{ display: "grid", gap: "1rem", marginTop: "1.4rem" }}
            >
              <PasswordInput
                label="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="At least 6 characters"
              />
              <PasswordInput
                label="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
              />
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <NeoButton type="submit" disabled={busy}>
                {busy ? "Saving…" : "Save new password"}
              </NeoButton>
              <NeoButton type="button" variant="ghost" onClick={goForgot} disabled={busy}>
                Use a different email
              </NeoButton>
            </form>
          </>
        )}

        <Link href="/" className="muted" style={{ marginTop: "1.6rem", fontSize: "0.85rem" }}>
          ← Back to website
        </Link>
      </div>
    </main>
  );
}
