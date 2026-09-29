"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase-browser";

export default function ResetPasswordPage() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function resolveSession() {
      const supabase = createSupabaseBrowser();
      const params = new URLSearchParams(window.location.search);
      const tokenHash = params.get("token_hash");
      const type = params.get("type");

      if (tokenHash && type) {
        const { data, error: otpErr } = await supabase.auth.verifyOtp({
          type,
          token_hash: tokenHash,
        });
        if (!cancelled) {
          if (otpErr) {
            setError("This link is invalid or has expired. Please request a new one.");
          } else if (data?.session) {
            setSession(data.session);
          }
          setChecking(false);
        }
        return;
      }

      const {
        data: { session: existing },
        error: sessionErr,
      } = await supabase.auth.getSession();

      if (!cancelled) {
        if (existing) {
          setSession(existing);
        } else if (sessionErr) {
          setError("This link is invalid or has expired. Please request a new one.");
        } else {
          const { data: refreshed } = await supabase.auth.getSession();
          if (refreshed?.session) setSession(refreshed.session);
          else setError("This link is invalid or has expired. Please request a new one.");
        }
        setChecking(false);
      }
    }

    resolveSession();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowser();
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) {
        setError(updateErr.message);
        return;
      }
      setDone(true);
      setTimeout(() => {
        window.location.href = "/login";
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="page-wrapper" style={{ maxWidth: 460, paddingTop: 60 }}>
        <div className="card" style={{ padding: "40px 32px", textAlign: "center" }}>
          <p className="text-muted">Loading…</p>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="page-wrapper" style={{ maxWidth: 460, paddingTop: 60 }}>
        <div className="card" style={{ padding: "40px 32px", textAlign: "center" }}>
          <div style={{ fontSize: "2.4rem", marginBottom: 10 }}>✅</div>
          <h1 style={{ fontSize: "1.4rem", marginBottom: 8 }}>Password updated</h1>
          <p className="text-muted" style={{ marginBottom: 16, fontSize: ".95rem" }}>
            Redirecting you to sign in…
          </p>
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
          Choose a new password
        </h1>
        <p className="text-muted" style={{ marginBottom: 24, fontSize: ".92rem" }}>
          {session?.user?.email ? `For ${session.user.email}.` : "Set your new password."}
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label htmlFor="password" style={{ display: "block", marginBottom: 6, fontSize: ".88rem", fontWeight: 600, color: "var(--color-text)" }}>
              New password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="8+ characters"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label htmlFor="confirm" style={{ display: "block", marginBottom: 6, fontSize: ".88rem", fontWeight: 600, color: "var(--color-text)" }}>
              Confirm new password
            </label>
            <input
              id="confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Same password"
              style={inputStyle}
            />
          </div>

          {error && (
            <div style={{ padding: "10px 14px", marginBottom: 16, borderRadius: "var(--radius)", background: "var(--danger-bg)", color: "var(--danger-text)", fontSize: ".88rem", textAlign: "left" }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%", padding: "12px 0", fontSize: "1rem" }}>
            {loading ? "Saving…" : "Update password"}
          </button>
        </form>

        <p className="text-muted" style={{ marginTop: 18, fontSize: ".88rem", textAlign: "center" }}>
          <a href="/forgot-password" style={{ fontWeight: 600 }}>Request a new link</a>
        </p>
      </div>
    </div>
  );
}