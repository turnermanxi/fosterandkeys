"use client";

import { useState } from "react";

/**
 * Public lead-intake form rendered on /in/[slug].
 * Posts to the account-scoped submit endpoint.
 */
export default function LeadIntakeForm({ slug, formName, branding = {} }) {
  const [values, setValues] = useState({
    full_name: "",
    email: "",
    phone: "",
    desired_locations: "",
    budget_min: "",
    budget_max: "",
    bedrooms: "",
    bathrooms: "",
    move_in_timeline: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(null);

  const headline =
    branding.headline || `Find your next place with ${formName || "us"}`;
  const subheadline =
    branding.subheadline ||
    "Tell us what you're looking for — we'll send you matched properties right away.";
  const successMessage =
    branding.success_message ||
    "Thanks! We've got your search details and will be in touch with matching properties.";

  function setField(key) {
    return (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/lead-forms/${encodeURIComponent(slug)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setDone(successMessage);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="card" style={{ padding: "48px 32px", textAlign: "center" }}>
        <div style={{ fontSize: "2.6rem", marginBottom: 12 }}>✓</div>
        <h1 style={{ fontSize: "1.35rem", marginBottom: 8 }}>Submission received</h1>
        <p className="text-muted" style={{ maxWidth: 420, margin: "0 auto" }}>
          {done}
        </p>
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
    fontSize: ".85rem",
    fontWeight: 600,
    color: "var(--text)",
  };

  return (
    <div className="card" style={{ padding: "36px 32px" }}>
      <h1 style={{ fontSize: "1.5rem", marginBottom: 6 }}>{headline}</h1>
      <p className="text-muted" style={{ marginBottom: 24, fontSize: ".95rem" }}>
        {subheadline}
      </p>

      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <label style={labelStyle}>Full name *</label>
            <input
              required
              value={values.full_name}
              onChange={setField("full_name")}
              placeholder="Jane Smith"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Email *</label>
            <input
              required
              type="email"
              value={values.email}
              onChange={setField("email")}
              placeholder="jane@example.com"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Phone</label>
            <input
              type="tel"
              value={values.phone}
              onChange={setField("phone")}
              placeholder="(555) 123-4567"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Preferred locations</label>
            <input
              value={values.desired_locations}
              onChange={setField("desired_locations")}
              placeholder="Houston, Dallas..." 
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Budget min ($/mo)</label>
            <input
              type="number"
              min="0"
              value={values.budget_min}
              onChange={setField("budget_min")}
              placeholder="1200"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Budget max ($/mo)</label>
            <input
              type="number"
              min="0"
              value={values.budget_max}
              onChange={setField("budget_max")}
              placeholder="2000"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Bedrooms</label>
            <select value={values.bedrooms} onChange={setField("bedrooms")} style={inputStyle}>
              <option value="">Any</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4+</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Move-in timeline</label>
            <input
              value={values.move_in_timeline}
              onChange={setField("move_in_timeline")}
              placeholder="As soon as possible, next month..."
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <label style={labelStyle}>Anything else we should know?</label>
          <textarea
            rows={3}
            value={values.notes}
            onChange={setField("notes")}
            placeholder="Pets, must-have amenities, preferred neighborhoods..."
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>

        {error && (
          <div
            style={{
              marginTop: 14,
              padding: "10px 14px",
              borderRadius: "var(--radius)",
              background: "var(--danger-bg)",
              color: "var(--danger-text)",
              fontSize: ".88rem",
            }}
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
          style={{ width: "100%", padding: "12px 0", fontSize: "1rem", marginTop: 20 }}
        >
          {submitting ? "Submitting…" : "Submit"}
        </button>
      </form>
    </div>
  );
}