/**
 * Pipeline stats + follow-up detection, shared by the dashboard (client) and
 * any future report emails (server). Pure functions over lead rows.
 */

const STALE_WINDOW_MS = 6 * 60 * 60 * 1000;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const TERMINAL_STATUSES = new Set([
  "approved",
  "denied",
  "commission_confirmed",
]);

const TOUR_STAGES = ["tour_scheduled", "tour_completed"];
const TOUR_SCHEDULED_STAGE = "tour_scheduled";
const TOUR_COMPLETED_STAGE = "tour_completed";

/**
 * Last point of activity on a lead: max of created_at, updated_at, and the
 * newest timeline event.
 * @returns {number} epoch ms, or 0 if the lead has no timestamps at all
 */
export function lastActivityAt(lead) {
  let last = 0;
  if (lead.created_at) {
    const t = new Date(lead.created_at).getTime();
    if (t > last) last = t;
  }
  if (lead.updated_at) {
    const t = new Date(lead.updated_at).getTime();
    if (t > last) last = t;
  }
  for (const ev of Array.isArray(lead.timeline) ? lead.timeline : []) {
    if (ev?.timestamp) {
      const t = new Date(ev.timestamp).getTime();
      if (t > last) last = t;
    }
  }
  return last;
}

/**
 * A lead "needs follow-up" when it's still in an active pipeline stage but
 * nothing has happened to it for >= staleHours.
 */
export function needsFollowUp(lead, staleHours = 6) {
  const status = lead.current_status || lead.status;
  if (!status || TERMINAL_STATUSES.has(status)) return false;
  const last = lastActivityAt(lead);
  return Date.now() - last >= staleHours * 60 * 60 * 1000;
}

/**
 * Time (in hours) from creation until the first timeline event matching any
 * of `stages`. Returns null if not reached.
 */
export function timeToFirstStageHours(lead, stages) {
  if (!lead.created_at) return null;
  const created = new Date(lead.created_at).getTime();
  for (const ev of Array.isArray(lead.timeline) ? lead.timeline : []) {
    if (stages.includes(ev?.stage) && ev.timestamp) {
      return (new Date(ev.timestamp).getTime() - created) / 3600000;
    }
  }
  return null;
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function round1(n) {
  return n == null ? null : Math.round(n * 10) / 10;
}

/**
 * Aggregate pipeline metrics for a set of account leads.
 */
export function pipelineStats(leads) {
  const stats = {
    total: leads.length,
    thisWeek: 0,
    needsFollowUp: 0,
    staleLeads: [],
    staleLeadIds: new Set(),
    toursScheduled: 0,
    applicationsSubmitted: 0,
    converted: 0,
    medianHoursToTour: null,
    medianHoursToApplication: null,
  };

  const toTour = [];
  const toApp = [];
  const now = Date.now();

  for (const lead of leads) {
    if (now - lastActivityAt(lead) <= WEEK_MS) stats.thisWeek++;

    if (needsFollowUp(lead)) {
      stats.needsFollowUp++;
      stats.staleLeadIds.add(lead.id);
      stats.staleLeads.push(lead);
    }

    const status = lead.current_status || lead.status;

    const firstTour = timeToFirstStageHours(lead, TOUR_STAGES);
    if (firstTour != null) {
      stats.toursScheduled++;
      toTour.push(firstTour);
    }

    const appTs = applicationSubmittedAtHours(lead);
    if (appTs != null) {
      stats.applicationsSubmitted++;
      toApp.push(appTs);
    }

    if (status === "approved" || status === "commission_confirmed") {
      stats.converted++;
    }
  }

  stats.medianHoursToTour = round1(median(toTour));
  stats.medianHoursToApplication = round1(median(toApp));
  return stats;
}

/**
 * Hours from creation to application submission, using the timeline event
 * first and application_status.applied_at as a fallback.
 */
function applicationSubmittedAtHours(lead) {
  const fromTimeline = timeToFirstStageHours(lead, ["application_submitted"]);
  if (fromTimeline != null) return fromTimeline;

  const appliedAt =
    lead.application_status?.applied_at || lead.application_applied_at;
  if (appliedAt && lead.created_at) {
    return (
      (new Date(appliedAt).getTime() - new Date(lead.created_at).getTime()) /
      3600000
    );
  }
  return null;
}

/**
 * Human label for a duration in hours: "3.5h", "2d 4h", "1w 2d".
 */
export function formatHours(hours) {
  if (hours == null) return "—";
  if (hours < 24) return `${round1(hours)}h`;
  const days = Math.floor(hours / 24);
  const rem = Math.round(hours % 24);
  if (days >= 7) {
    const w = Math.floor(days / 7);
    const d = days % 7;
    return d ? `${w}w ${d}d` : `${w}w`;
  }
  return rem ? `${days}d ${rem}h` : `${days}d`;
}

export { STALE_WINDOW_MS, TOUR_SCHEDULED_STAGE, TOUR_COMPLETED_STAGE };