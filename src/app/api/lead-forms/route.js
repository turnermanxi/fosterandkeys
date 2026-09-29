import { NextResponse } from "next/server";
import { getSupabaseAdmin, getUserAccount } from "@/lib/supabase";
import { getDefaultForm, formUrls } from "@/lib/lead-forms";

export const runtime = "nodejs";

/**
 * GET /api/lead-forms
 * Returns the current account's default intake form with usable URLs + secret.
 */
export async function GET() {
  try {
    const account = await getUserAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const form = await getDefaultForm(account.id);
    if (!form) {
      return NextResponse.json({ form: null }, { status: 200 });
    }

    return NextResponse.json({ form: { ...form, ...formUrls(form) } });
  } catch (err) {
    console.error("GET /api/lead-forms error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/**
 * POST /api/lead-forms
 * Ensures the default form exists and optionally regenerates its webhook
 * secret or updates its name/branding.
 *
 * Body: { regenerate_secret?: boolean, name?, branding? }
 */
export async function POST(request) {
  try {
    const account = await getUserAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const supabase = getSupabaseAdmin();

    const existing = await getDefaultForm(account.id);
    const formId = existing?.id;

    if (!body?.regenerate_secret && !body?.name && !body?.branding) {
      // Nothing to change — just ensure/return.
      const form = existing;
      if (!form) {
        const { default: leadForms } = await import("@/lib/lead-forms");
        const created = await leadForms.ensureDefaultForm(account.id);
        return NextResponse.json({ form: { ...created, ...formUrls(created) } });
      }
      return NextResponse.json({ form: { ...form, ...formUrls(form) } });
    }

    const patch = {};
    if (body?.regenerate_secret) {
      patch.webhook_secret = crypto.randomUUID();
    }
    if (body?.name) patch.name = String(body.name).slice(0, 120);
    if (body?.branding) patch.branding = body.branding;
    patch.updated_at = new Date().toISOString();

    const { data: form, error } = await supabase
      .from("lead_forms")
      .update(patch)
      .eq("id", formId)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ form: { ...form, ...formUrls(form) } });
  } catch (err) {
    console.error("POST /api/lead-forms error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}