"use client";

import { useMemo } from "react";
import { pipelineStats, formatHours } from "@/lib/pipelineStats";

const STALE_MSG = "hasn't been touched in 6+ hours — reach out before they go cold.";

/**
 * Pipeline pulse strip + follow-up banner for the leads tab.
 * Pure display: all metrics are computed client-side from the loaded leads.
 */
export default function PipelineStats({ leads, onLeadClick }) {
  const stats = useMemo(() => pipelineStats(leads || []), [leads]);

  const cells = [
    { label: "Leads (7d)", value: String(stats.thisWeek) },
    { label: "Total leads", value: String(stats.total) },
    { label: "Tours booked", value: String(stats.toursScheduled) },
    { label: "Apps submitted", value: String(stats.applicationsSubmitted) },
    { label: "Time to tour", value: formatHours(stats.medianHoursToTour) },
    { label: "Time to app", value: formatHours(stats.medianHoursToApplication) },
    { label: "Converted", value: String(stats.converted) },
  ];

  return (
    <>
      {stats.needsFollowUp > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 12,
            padding: "12px 16px",
            marginBottom: 12,
            borderRadius: 8,
            border: "1px solid var(--warning-border, #f0c36d)",
            background: "var(--warning-bg, #fff8e1)",
            color: "var(--warning-text, #7a5c00)",
            fontSize: ".9rem",
          }}
        >
          <span style={{ fontSize: "1.1rem" }}>⏰</span>
          <div style={{ flex: 1 }}>
            <strong>{stats.needsFollowUp} lead{stats.needsFollowUp === 1 ? "" : "s"} need follow-up.</strong>{" "}
            {stats.staleLeads.slice(0, 5).map((lead, i) => {
              const name = lead.full_name || lead.email || "a lead";
              return (
                <span key={lead.id}>
                  {i > 0 && ", "}
                  <button
                    onClick={() => onLeadClick?.(lead)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "inherit",
                      textDecoration: "underline",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: "inherit",
                    }}
                  >
                    {name}
                  </button>
                  <span className="text-muted" style={{ fontSize: ".82rem" }}>
                    {" "}{STALE_MSG}
                  </span>
                </span>
              );
            })}
            {stats.staleLeads.length > 5 &&
              ` +${stats.staleLeads.length - 5} more`}
          </div>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
          gap: 10,
          marginBottom: 14,
        }}
      >
        {cells.map((c) => (
          <div
            key={c.label}
            className="card"
            style={{ padding: "12px 14px", textAlign: "center" }}
          >
            <div
              className="text-muted"
              style={{ fontSize: ".72rem", fontWeight: 600, letterSpacing: ".06em", textTransform: "uppercase", marginBottom: 4 }}
            >
              {c.label}
            </div>
            <div style={{ fontSize: "1.25rem", fontWeight: 700 }}>{c.value}</div>
          </div>
        ))}
      </div>
    </>
  );
}