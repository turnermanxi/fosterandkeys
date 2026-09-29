import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * GET /api/health
 *
 * Lightweight public heartbeat for uptime monitors (UptimeRobot, Uptime Kuma).
 */
export async function GET() {
  return NextResponse.json({ ok: true, ts: new Date().toISOString() });
}