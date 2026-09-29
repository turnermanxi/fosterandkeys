import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { slugifyAccountName } from "@/lib/lead-intake";
import { ensureDefaultForm } from "@/lib/lead-forms";

export const runtime = "nodejs";

/**
 * POST /api/auth/signup
 *
 * Creates a Supabase auth user AND the tenant's accounts row, plus a default
 * hosted lead-intake form. Auto-activates the account (status='active') so
 * testers can use the app immediately after confirming their email.
 *
 * When Supabase has "Confirm email" ON, signUp returns no session and the
 * client must show a "check your email" screen.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const email = (body?.email || "").trim().toLowerCase();
    const password = body?.password || "";
    const name = (body?.name || "").trim();

    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
    }
    if (!password || password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }
    if (!name) {
      return NextResponse.json({ error: "Your name is required" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    // 1. Create the Supabase auth user.
    const { data, error: signUpErr } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });

    if (signUpErr) {
      return NextResponse.json({ error: signUpErr.message }, { status: 400 });
    }

    const userId = data?.user?.id;
    if (!userId) {
      return NextResponse.json(
        { error: "Signup failed — no user was created" },
        { status: 500 }
      );
    }

    // 2. Create (or reuse) the accounts row. Idempotent so a re-run after a
    //    partial failure never duplicates the tenant.
    const { data: existing } = await supabase
      .from("accounts")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    let accountId;
    if (existing) {
      accountId = existing.id;
    } else {
      const slug = slugifyAccountName(name, userId);
      const { data: account, error: accountErr } = await supabase
        .from("accounts")
        .insert({
          id: userId,
          user_id: userId,
          email,
          name,
          status: "active",
          role: "owner",
          slug,
          onboarding: {},
          branding: {},
        })
        .select("id")
        .single();

      if (accountErr) {
        console.error("Account creation failed:", accountErr);
        return NextResponse.json(
          { error: "Account creation failed. Please contact support." },
          { status: 500 }
        );
      }
      accountId = account.id;
    }

    // 3. Ensure a default hosted intake form exists.
    if (accountId) {
      try {
        await ensureDefaultForm(accountId);
      } catch (formErr) {
        console.error("Default form creation failed (non-fatal):", formErr);
      }
    }

    return NextResponse.json({
      success: true,
      needsEmailConfirmation: !data?.session,
      user: { id: userId, email },
    });
  } catch (err) {
    console.error("POST /api/auth/signup error:", err);
    return NextResponse.json(
      { error: err.message ?? "Internal server error" },
      { status: 500 }
    );
  }
}