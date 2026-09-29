"use client";

import { useState, useEffect } from "react";

const METHODS = [
  {
    id: "hosted_form",
    icon: "🔗",
    title: "Built-in form link",
    desc: "We host a clean lead form for you. Just send clients the link — responses land straight in your pipeline.",
  },
  {
    id: "google_forms",
    icon: "📝",
    title: "Google Forms",
    desc: "Connect an existing Google Form. We give you a copy-paste Apps Script that pushes every response to your account.",
  },
  {
    id: "webhook",
    icon: "🧩",
    title: "Website / WordPress",
    desc: "Point your website form at a personal webhook URL. Same pipeline, your own site.",
  },
];

function buildAppsScript({ webhookUrl, secret }) {
  return `// Foster & Keys — Google Form → Lead intake
// 1. Create your form in Google Forms. Add questions matching the field names
//    in the mapping below (name, email, phone, location, budget, move date...).
// 2. In the form, click ⋮ → Script editor.
// 3. Paste this entire file, save it, and add an onFormSubmit trigger:
//    Triggers (⏰) → Add trigger → onFormSubmit → Form submit → Save.
// 4. Test by submitting the form once; the lead appears in your dashboard.

var WEBHOOK_URL   = '${webhookUrl}';
var WEBHOOK_SECRET = '${secret}';

function onFormSubmit(e) {
  var responses = e.response.getItemResponses();
  var get = function (labels) {
    for (var i = 0; i < responses.length; i++) {
      var title = responses[i].getItem().getTitle().toLowerCase();
      for (var j = 0; j < labels.length; j++) {
        if (title.indexOf(labels[j]) !== -1) return responses[i].getResponse();
      }
    }
    return '';
  };

  var payload = {
    full_name:         get(['name', 'full name']),
    email:             get(['email']),
    phone:             get(['phone', 'cell']),
    desired_location:  get(['location', 'city', 'area', 'where']),
    budget_min:        null,
    budget_max:        get(['budget', 'rent', 'price']),
    bedrooms:          null,
    move_in_timeline:  get(['move', 'timeline', 'date', 'when']),
    notes:             get(['notes', 'anything', 'additional'])
  };

  UrlFetchApp.fetch(WEBHOOK_URL, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-webhook-secret': WEBHOOK_SECRET },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
}`;
}

const SAMPLE_PAYLOAD = {
  full_name: "Jane Smith",
  email: "jane@example.com",
  phone: "(555) 123-4567",
  desired_location: "Houston",
  budget_min: 1200,
  budget_max: 2000,
  bedrooms: 2,
  move_in_timeline: "Next month",
  notes: "Prefers a garage and allows pets",
};

export default function OnboardingPage() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.status === 401) {
          window.location.href = "/login?redirect=/onboarding";
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load your account");
        setMe(data);
        if (data.account?.onboarding_done) {
          window.location.href = "/dashboard";
          return;
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function ensureSecret() {
    if (me?.form?.webhook_secret) return;
    try {
      const res = await fetch("/api/lead-forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regenerate_secret: true }),
      });
      const data = await res.json();
      if (res.ok && data.form) {
        setMe((m) => ({ ...m, form: data.form }));
      }
    } catch (err) {
      console.error("Failed to generate webhook secret:", err);
    }
  }

  async function selectMethod(id) {
    setMethod(id);
    if (id !== "hosted_form") {
      await ensureSecret();
    }
    setStep(2);
  }

  async function finish() {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/onboarding-complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Could not finish setup");
      }
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
  }

  if (loading) {
    return (
      <div className="page-wrapper" style={{ maxWidth: 720 }}>
        <div className="card" style={{ padding: 48 }}>
          <div className="skeleton" style={{ height: 20, width: "60%", marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 20, width: "80%" }} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-wrapper" style={{ maxWidth: 480, paddingTop: 60 }}>
        <div className="card" style={{ padding: "40px 32px", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.3rem", marginBottom: 10 }}>Something went wrong</h1>
          <p className="text-muted" style={{ marginBottom: 20 }}>{error}</p>
          <a className="btn btn-primary" href="/login">Go to sign in</a>
        </div>
      </div>
    );
  }

  const form = me?.form;
  const account = me?.account;
  const hostedUrl =
    form?.hosted_url ||
    (typeof window !== "undefined" && form?.slug
      ? `${window.location.origin}/in/${form.slug}`
      : null);
  const webhookUrl = form?.webhook_url;
  const secret = form?.webhook_secret;

  if (step === 1) {
    return (
      <div className="page-wrapper" style={{ maxWidth: 760, paddingTop: 44 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <span
            style={{
              display: "inline-block",
              padding: "5px 12px",
              borderRadius: 99,
              background: "var(--primary-soft)",
              color: "var(--color-primary)",
              fontSize: ".72rem",
              fontWeight: 700,
              letterSpacing: ".12em",
              textTransform: "uppercase",
            }}
          >
            Welcome, {account?.name || "friend"} — step 1 of 2
          </span>
          <h1 style={{ fontSize: "1.7rem", marginTop: 12, marginBottom: 6 }}>
            How do you receive leads today?
          </h1>
          <p className="text-muted" style={{ fontSize: ".95rem" }}>
            Pick one to start — you can change or add more intake channels later.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 16 }}>
          {METHODS.map((m) => (
            <button
              key={m.id}
              onClick={() => selectMethod(m.id)}
              className="card"
              style={{
                cursor: "pointer",
                textAlign: "left",
                marginBottom: 0,
                border: "2px solid var(--border)",
                background: "var(--surface)",
                transition: "border-color .15s, transform .1s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--color-primary-light)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
            >
              <div style={{ fontSize: "1.8rem", marginBottom: 10 }}>{m.icon}</div>
              <h2 style={{ fontSize: "1.05rem", marginBottom: 6 }}>{m.title}</h2>
              <p className="text-muted" style={{ fontSize: ".88rem" }}>{m.desc}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper" style={{ maxWidth: 820, paddingTop: 40 }}>
      <button
        className="btn btn-text btn-sm"
        onClick={() => setStep(1)}
        style={{ marginBottom: 4 }}
      >
        ← Change method
      </button>

      {method === "hosted_form" && (
        <div className="card" style={{ padding: "36px 32px" }}>
          <span className="text-muted" style={{ fontSize: ".72rem", fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase" }}>
            Your lead form is ready
          </span>
          <h1 style={{ fontSize: "1.5rem", margin: "8px 0 6px" }}>
            Share this link with your clients
          </h1>
          <p className="text-muted" style={{ marginBottom: 20, fontSize: ".92rem" }}>
            Send it in a text, email, or add it to your website &amp; social bios. Every
            submission becomes a scorable lead in your dashboard.
          </p>

          <div
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              padding: "12px 14px",
              borderRadius: "var(--radius)",
              border: "1px solid var(--border-strong)",
              background: "var(--surface-2)",
              marginBottom: 14,
            }}
          >
            <span style={{ flex: 1, fontSize: ".92rem", wordBreak: "break-all", fontFamily: "monospace" }}>
              {hostedUrl}
            </span>
            <button className="btn btn-primary btn-sm" onClick={() => copyText(hostedUrl)}>
              Copy link
            </button>
          </div>

          <div
            style={{
              border: "1px dashed var(--color-primary-light)",
              borderRadius: "var(--radius)",
              padding: "20px 22px",
              background: "var(--primary-soft)",
              marginBottom: 24,
            }}
          >
            <small style={{ display: "block", marginBottom: 6, fontWeight: 700, color: "var(--color-primary)" }}>
              Preview
            </small>
            <p style={{ fontWeight: 600, marginBottom: 4 }}>Find your next place with {account?.name || "us"}</p>
            <p className="text-muted" style={{ fontSize: ".85rem", marginBottom: 10 }}>
              Full name, email, budget, locations, move-in date…
            </p>
            <span className="btn btn-sm" style={{ pointerEvents: "none" }}>
              Submit
            </span>
          </div>

          <button className="btn btn-primary" style={{ width: "100%", padding: "12px 0", fontSize: "1rem" }} onClick={finish} disabled={busy}>
            {busy ? "Finishing setup…" : "Done — open my dashboard"}
          </button>
        </div>
      )}

      {method === "google_forms" && (
        <GoogleFormsCard
          accountName={account?.name}
          webhookUrl={webhookUrl}
          secret={secret}
          busy={busy}
          onFinish={finish}
          onCopy={copyText}
        />
      )}

      {method === "webhook" && (
        <div className="card" style={{ padding: "36px 32px" }}>
          <span className="text-muted" style={{ fontSize: ".72rem", fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase" }}>
            Webhook intake
          </span>
          <h1 style={{ fontSize: "1.5rem", margin: "8px 0 6px" }}>
            Add your website form
          </h1>
          <p className="text-muted" style={{ marginBottom: 20, fontSize: ".92rem" }}>
            POST the same fields to your personal webhook URL. Use the secret to keep
            submissions private.
          </p>

          <Label>Your webhook URL</Label>
          <CodeRow value={webhookUrl || "—"} onCopy={() => copyText(webhookUrl)} />
          <Label>Secret (send as x-webhook-secret)</Label>
          <CodeRow value={secret || "—"} onCopy={() => copyText(secret)} />

          <Label>Example payload</Label>
          <pre
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              padding: "14px 16px",
              fontSize: ".8rem",
              overflow: "auto",
              marginBottom: 22,
              color: "var(--text)",
            }}
          >
{`curl -X POST "${webhookUrl}" \\
  -H "content-type: application/json" \\
  -H "x-webhook-secret: ${secret}" \\
  -d '${JSON.stringify(SAMPLE_PAYLOAD, null, 2)}'`}
          </pre>

          <p className="text-muted" style={{ fontSize: ".86rem", marginBottom: 22 }}>
            Using WordPress? Your existing{" "}
            <code style={{ background: "var(--surface-2)", padding: "2px 6px", borderRadius: 6 }}>
              /api/webhook/wpform
            </code>{" "}
            endpoint still works with an{" "}
            <code style={{ background: "var(--surface-2)", padding: "2px 6px", borderRadius: 6 }}>
              x-account-slug: {account?.slug}
            </code>{" "}
            header.
          </p>

          <button className="btn btn-primary" style={{ width: "100%", padding: "12px 0", fontSize: "1rem" }} onClick={finish} disabled={busy}>
            {busy ? "Finishing setup…" : "Done — open my dashboard"}
          </button>
        </div>
      )}
    </div>
  );
}

function GoogleFormsCard({ accountName, webhookUrl, secret, busy, onFinish, onCopy }) {
  const script = buildAppsScript({ webhookUrl: webhookUrl || "https://your-app.example/api/webhook/forms/your-slug", secret: secret || "YOUR_SECRET" });
  return (
    <div className="card" style={{ padding: "36px 32px" }}>
      <span className="text-muted" style={{ fontSize: ".72rem", fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase" }}>
        Google Forms
      </span>
      <h1 style={{ fontSize: "1.5rem", margin: "8px 0 6px" }}>
        Connect your Google Form
      </h1>
      <p className="text-muted" style={{ marginBottom: 20, fontSize: ".92rem" }}>
        Two optional steps. Every form submission will land in your dashboard as a lead.
      </p>

      <ol style={{ paddingLeft: 20, marginBottom: 20, fontSize: ".92rem" }}>
        <li style={{ marginBottom: 8 }}>
          In your Google Form, click <strong>⋮ → Script editor</strong>, paste the script
          below, and save.
        </li>
        <li style={{ marginBottom: 8 }}>
          Add a trigger: <strong>Triggers (⏰) → + Add Trigger → onFormSubmit → Form submit → Save</strong>.
        </li>
        <li>Submit the form once as a test — the lead appears on your dashboard.</li>
      </ol>

      <Label>Apps Script (copy all)</Label>
      <div style={{ position: "relative", marginBottom: 22 }}>
        <pre
          style={{
            background: "var(--surface-2)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            padding: "14px 60px 14px 16px",
            fontSize: ".74rem",
            lineHeight: 1.5,
            overflow: "auto",
            maxHeight: 380,
            color: "var(--text)",
          }}
        >
          {script}
        </pre>
        <button
          className="btn btn-sm"
          style={{ position: "absolute", top: 10, right: 10 }}
          onClick={() => onCopy(script)}
        >
          Copy
        </button>
      </div>

      <Label>Webhook URL (already in the script)</Label>
      <div
        style={{
          display: "flex", gap: 10, alignItems: "center",
          padding: "10px 14px", borderRadius: "var(--radius)",
          border: "1px solid var(--border-strong)", background: "var(--surface-2)",
          marginBottom: 22, fontFamily: "monospace", fontSize: ".85rem", wordBreak: "break-all",
        }}
      >
        <span style={{ flex: 1 }}>{webhookUrl}</span>
        <button className="btn btn-text btn-sm" onClick={() => onCopy(webhookUrl)}>Copy</button>
      </div>

      <p className="text-muted" style={{ fontSize: ".86rem", marginBottom: 22 }}>
        Question titles with <strong>name</strong>, <strong>email</strong>,{" "}
        <strong>phone</strong>, <strong>location / city</strong>, <strong>budget</strong>, and{" "}
        <strong>move date</strong> are matched automatically. Anything else can go in a
        notes question. Need help? Just ask — happy to wire it up for you,{" "}
        {accountName || "team"}.
      </p>

      <button className="btn btn-primary" style={{ width: "100%", padding: "12px 0", fontSize: "1rem" }} onClick={onFinish} disabled={busy}>
        {busy ? "Finishing setup…" : "Done — open my dashboard"}
      </button>
    </div>
  );
}

function Label({ children }) {
  return (
    <div style={{ display: "block", margin: "0 0 6px", fontSize: ".8rem", fontWeight: 600, color: "var(--text-muted)" }}>
      {children}
    </div>
  );
}

function CodeRow({ value, onCopy }) {
  return (
    <div
      style={{
        display: "flex", gap: 10, alignItems: "center",
        padding: "10px 14px", borderRadius: "var(--radius)",
        border: "1px solid var(--border-strong)", background: "var(--surface-2)",
        marginBottom: 18, fontFamily: "monospace", fontSize: ".85rem", wordBreak: "break-all",
      }}
    >
      <span style={{ flex: 1 }}>{value}</span>
      <button className="btn btn-text btn-sm" onClick={onCopy}>Copy</button>
    </div>
  );
}