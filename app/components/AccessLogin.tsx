"use client";

import { useState } from "react";

// "Already purchased? Sign in with your email." Two steps: request a 6-digit
// code, then enter it. On success the server sets the signed session cookie and
// tells us whether this email still has access, so we route accordingly.
type Step = "email" | "code";

export default function AccessLogin() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send the code.");
      setStep("code");
      setNotice(`We sent a 6-digit code to ${email}. Enter it below.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not verify the code.");
      if (data.hasAccess) {
        window.location.href = "/app";
      } else {
        setError(
          "That email doesn't have active access. Its 7 days may have ended — grab another pass above.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button type="button" className="link-button" onClick={() => setOpen(true)}>
        Already purchased? Sign in with your email
      </button>
    );
  }

  return (
    <div className="access-login">
      {step === "email" ? (
        <form onSubmit={requestCode}>
          <label htmlFor="login-email">Email you paid with</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Sending…" : "Send me a code"}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyCode}>
          <label htmlFor="login-code">6-digit code</label>
          <input
            id="login-code"
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Checking…" : "Sign in"}
          </button>
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setStep("email");
              setCode("");
              setError("");
              setNotice("");
            }}
          >
            Use a different email
          </button>
        </form>
      )}
      {notice && <p className="access-login-notice">{notice}</p>}
      {error && <p className="access-login-error">{error}</p>}
    </div>
  );
}
