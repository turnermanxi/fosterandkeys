import { NextResponse } from "next/server";
import { getUserAccount, getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

/**
 * POST /api/auth/onboarding-complete
 *
 * Marks the current user's onboarding as complete, persisting the chosen
 * lead-intake method so the dashboard knows setup is done.
 *
 * Body: { method: "hosted_form" | "google_forms" | "webhook" }
 */
export async function POST(request) {
  try {
    const account = await getUserAccount();
    if (!account) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const method = body?.method || "hosted_form";

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("accounts")
      .update({
        onboarding: {
          complete: true,
          completed_at: new Date().toISOString(),
          intake_method: method,
        },
      })
      .eq("id", account.id)
      .select("onboarding")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, onboarding: data.onboarding });
  } catch (err) {
    console.error("POST /api/auth/onboarding-complete error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}