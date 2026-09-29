"use client";

import { useState } from "react";

export default function SignupPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState(null);

  function setField(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (form.password !== form.confirm) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Signup failed. Please try again.");
        return;
      }

      if (data.needsEmailConfirmation) {
        setNeedsConfirmation(true);
        return;
      }

      window.location.href = "/onboarding";
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setResendMessage(null);
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setResendMessage("Sent! Give it a few minutes and check your spam folder.");
      } else {
        setResendMessage("We couldn't resend it — check the address and try again.");
      }
    } catch (err) {
      setResendMessage("We couldn't resend it. Please try again.");
    } finally {
      setResending(false);
    }
  }

  if (needsConfirmation) {
    return (
      <div className="page-wrapper" style={{ maxWidth: 460, paddingTop: 60 }}>
        <div className="card" style={{ padding: "40px 32px", textAlign: "center" }}>
          <div style={{ fontSize: "2.4rem", marginBottom: 10 }}>✉️</div>
          <h1 style={{ fontSize: "1.4rem", marginBottom: 8 }}>Check your email</h1>
          <p className="text-muted" style={{ marginBottom: 14, fontSize: ".95rem" }}>
            We sent a confirmation link to <strong>{form.email}</strong>. It can take
            a few minutes to arrive — check your spam/junk folder if you don't see it.
            Click the link to activate your account, then sign in to finish setup.
          </p>
          {resendMessage && (
            <p
              style={{
                marginBottom: 14,
                fontSize: ".9rem",
                fontWeight: 600,
                color: "var(--success-text, #0f766e)",
              }}
            >
              {resendMessage}
            </p>
          )}
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <a className="btn" style={{ textDecoration: "none" }} href="/login">
              Go to sign in
            </a>
            <button
              className="btn btn-primary"
              disabled={resending}
              onClick={handleResend}
            >
              {resending ? "Resending…" : "Resend email"}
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
  const labelStyle = {
    display: "block",
    marginBottom: 6,
    fontSize: ".88rem",
    fontWeight: 600,
    color: "var(--color-text)",
  };

  return (
    <div className="page-wrapper" style={{ maxWidth: 460, paddingTop: 50 }}>
      <div className="card" style={{ padding: "40px 32px" }}>
        <h1 style={{ fontSize: "1.6rem", marginBottom: 4, color: "var(--color-primary)" }}>
          Create your account
        </h1>
        <p className="text-muted" style={{ marginBottom: 26, fontSize: ".92rem" }}>
          Set up your lead intake in under a minute.
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label htmlFor="name" style={labelStyle}>Your name</label>
            <input
              id="name"
              value={form.name}
              onChange={setField("name")}
              required
              autoComplete="name"
              placeholder="Alex Rivera"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label htmlFor="email" style={labelStyle}>Work email</label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={setField("email")}
              required
              autoComplete="email"
              placeholder="you@youragency.com"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label htmlFor="password" style={labelStyle}>Password</label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={setField("password")}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="8+ characters"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label htmlFor="confirm" style={labelStyle}>Confirm password</label>
            <input
              id="confirm"
              type="password"
              value={form.confirm}
              onChange={setField("confirm")}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Same password"
              style={inputStyle}
            />
          </div>

          {error && (
            <div
              style={{
                padding: "10px 14px",
                marginBottom: 16,
                borderRadius: "var(--radius)",
                background: "var(--danger-bg)",
                color: "var(--danger-text)",
                fontSize: ".88rem",
                textAlign: "left",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", padding: "12px 0", fontSize: "1rem" }}
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-muted" style={{ marginTop: 20, fontSize: ".88rem", textAlign: "center" }}>
          Already have an account?{" "}
          <a href="/login" style={{ fontWeight: 600 }}>Sign in</a>
        </p>
      </div>
    </div>
  );
}