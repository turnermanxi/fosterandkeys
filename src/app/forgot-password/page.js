"use client";

import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="page-wrapper" style={{ maxWidth: 460, paddingTop: 60 }}>
        <div className="card" style={{ padding: "40px 32px", textAlign: "center" }}>
          <div style={{ fontSize: "2.4rem", marginBottom: 10 }}>✉️</div>
          <h1 style={{ fontSize: "1.4rem", marginBottom: 8 }}>Check your email</h1>
          <p className="text-muted" style={{ marginBottom: 14, fontSize: ".95rem" }}>
            If an account exists for <strong>{email}</strong>, we just sent a reset
            link. It can take a few minutes to arrive — be sure to check your
            spam/junk folder.
          </p>
          {error && (
            <p style={{ color: "var(--danger-text)", fontSize: ".88rem", marginBottom: 14 }}>
              {error}
            </p>
          )}
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <a className="btn" style={{ textDecoration: "none" }} href="/login">
              Back to sign in
            </a>
            <button className="btn btn-primary" disabled={loading} onClick={() => setSent(false)}>
              Try another email
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius)",
    fontSize: ".95rem",
    outline: "none",
    background: "var(--surface)",
    color: "var(--text)",
  };

  return (
    <div className="page-wrapper" style={{ maxWidth: 460, paddingTop: 60 }}>
      <div className="card" style={{ padding: "40px 32px" }}>
        <h1 style={{ fontSize: "1.4rem", marginBottom: 6, color: "var(--color-primary)" }}>
          Forgot your password?
        </h1>
        <p className="text-muted" style={{ marginBottom: 24, fontSize: ".92rem" }}>
          Enter the email you signed up with and we'll send you a reset link.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 24 }}>
            <label htmlFor="email" style={{ display: "block", marginBottom: 6, fontSize: ".88rem", fontWeight: 600, color: "var(--color-text)" }}>
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="you@youragency.com"
              style={inputStyle}
            />
          </div>

          {error && (
            <div style={{ padding: "10px 14px", marginBottom: 16, borderRadius: "var(--radius)", background: "var(--danger-bg)", color: "var(--danger-text)", fontSize: ".88rem", textAlign: "left" }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%", padding: "12px 0", fontSize: "1rem" }}>
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>

        <p className="text-muted" style={{ marginTop: 18, fontSize: ".88rem", textAlign: "center" }}>
          Remembered it?{" "}
          <a href="/login" style={{ fontWeight: 600 }}>Sign in</a>
        </p>
      </div>
    </div>
  );
}