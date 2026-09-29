import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { processNewLead } from "@/lib/lead-processing";
import { buildLeadPayload } from "@/lib/lead-intake";

export const runtime = "nodejs";

/**
 * POST /api/webhook/forms/[slug]
 *
 * External webhook endpoint for Google Forms (Apps Script), websites, and
 * WordPress-style forms. Resolves the account via the form slug and requires
 * `x-webhook-secret` whenever the account's form has one configured
 * (mirrors the existing /api/webhook/wpform auth behaviour).
 */
export async function POST(request, { params }) {
  try {
    const { slug } = await params;
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const secret = request.headers.get("x-webhook-secret");
    const supabase = getSupabaseAdmin();

    const { data: form, error: formErr } = await supabase
      .from("lead_forms")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (formErr || !form) {
      return NextResponse.json({ error: "Form not found" }, { status: 404 });
    }

    const { data: account, error: accountErr } = await supabase
      .from("accounts")
      .select("*")
      .eq("id", form.account_id)
      .single();

    if (accountErr || !account || account.status !== "active") {
      return NextResponse.json(
        { error: "Form is not currently accepting submissions" },
        { status: 403 }
      );
    }

    // --- Auth: global secret (legacy) or the form's per-account secret ---
    const expectedSecret =
      form.webhook_secret || process.env.WEBHOOK_SECRET || "";
    if (expectedSecret && secret !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const lead = buildLeadPayload(body, account.id, "webhook");

    const result = await processNewLead(lead, {
      accountId: account.id,
      autoReply: true,
    });

    return NextResponse.json({
      success: true,
      lead_id: result.lead.id,
      results_url: result.resultsUrl,
      matches: result.matchCount,
      units_evaluated: result.unitsEvaluated,
      ai_summary: result.aiSummary,
    });
  } catch (err) {
    console.error("Webhook forms error:", err);
    return NextResponse.json(
      { error: err.message ?? "Internal server error" },
      { status: 500 }
    );
  }
}