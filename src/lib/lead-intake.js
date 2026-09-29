import { v4 as uuidv4 } from "uuid";

export function parseNum(val) {
  if (val == null || val === "") return null;
  const n = Number(val);
  return Number.isNaN(n) ? null : n;
}

/**
 * Build a complete lead row for the intake pipeline from a form/webhook payload.
 * Account scoping is applied here so every intake channel creates a tenant-owned lead.
 *
 * @param {object} body – raw payload from hosted form or external webhook
 * @param {string|null} accountId
 * @param {string} sourceLabel – e.g. "form", "webhook", "google forms"
 * @param {object} [extraFields] – merged into the lead row (e.g. raw_email)
 */
export function buildLeadPayload(body, accountId, sourceLabel = "form", extraFields = {}) {
  const desiredLocations = Array.isArray(body.desired_locations)
    ? body.desired_locations.map((s) => String(s).trim()).filter(Boolean)
    : [];

  return {
    full_name: body.full_name ?? body.name ?? "",
    email: body.email ?? "",
    phone: body.phone ?? "",
    budget_min: parseNum(body.budget_min),
    budget_max: parseNum(body.budget_max),
    desired_location: desiredLocations.length
      ? desiredLocations.join("; ")
      : (body.desired_location ?? body.location ?? ""),
    bedrooms: parseNum(body.bedrooms),
    bathrooms: parseNum(body.bathrooms),
    move_in_timeline: body.move_in_timeline ?? body.timeline ?? "",
    notes: body.notes ?? body.additional_notes ?? "",
    results_token: uuidv4(),
    current_status: "created",
    account_id: accountId,
    timeline: [
      {
        stage: "created",
        timestamp: new Date().toISOString(),
        notes: `Lead created from ${sourceLabel} submission`,
        visibility: "both",
      },
    ],
    ...extraFields,
  };
}

/**
 * Derive a URL-safe unique slug from a name, with the typical
 * `<name>-<uuid-prefix>` convention used across the app.
 */
export function slugifyAccountName(name, idPrefix) {
  const base =
    name
      .toString()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "account";
  return `${base}-${String(idPrefix).slice(0, 8)}`;
}