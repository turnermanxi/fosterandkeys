import { NextResponse } from "next/server";
import { getSupabaseUser, getUserAccount } from "@/lib/supabase";
import { ensureDefaultForm, formUrls } from "@/lib/lead-forms";

export const runtime = "nodejs";

/**
 * GET /api/auth/me
 *
 * Returns the authenticated user, their account, and their default intake
 * form details (hosted link + webhook URL/secret). Used by the signup page,
 * the onboarding wizard, and the dashboard intake card.
 */
export async function GET() {
  try {
    const user = await getSupabaseUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const account = await getUserAccount();
    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    let form = null;
    let formInfo = null;
    try {
      form = await ensureDefaultForm(account.id);
      if (form) {
        const urls = formUrls(form);
        formInfo = {
          slug: form.slug,
          name: form.name,
          hosted_url: urls.hosted_url,
          webhook_url: urls.webhook_url,
          webhook_secret: form.webhook_secret || null,
        };
      }
    } catch (formErr) {
      console.error("Failed to load/ensure lead form (non-fatal):", formErr);
    }

    const onboardingDone =
      account.onboarding &&
      Object.keys(account.onboarding).length > 0 &&
      account.onboarding.complete !== false;

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: account.name || user.user_metadata?.name || user.email,
      },
      account: {
        id: account.id,
        email: account.email,
        name: account.name,
        slug: account.slug,
        status: account.status,
        role: account.role,
        branding: account.branding || {},
        onboarding: account.onboarding || {},
        onboarding_done: !!onboardingDone,
      },
      form: formInfo,
    });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}