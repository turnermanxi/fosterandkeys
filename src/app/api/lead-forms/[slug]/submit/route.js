import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { processNewLead } from "@/lib/lead-processing";
import { buildLeadPayload } from "@/lib/lead-intake";

export const runtime = "nodejs";

/**
 * POST /api/lead-forms/[slug]/submit
 *
 * Public ingestion for the hosted intake form at /in/[slug]. Creates a lead
 * in the form owner's account and runs it through matching/scoring.
 *
 * No webhook secret required (the form is served by us and has no secret);
 * the payload is the hosted form's fields.
 */
export async function POST(request, { params }) {
  try {
    const { slug } = await params;
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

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

    const lead = buildLeadPayload(body, account.id, "form");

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
    });
  } catch (err) {
    console.error("Lead form submit error:", err);
    return NextResponse.json(
      { error: err.message ?? "Internal server error" },
      { status: 500 }
    );
  }
}