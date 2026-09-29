import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sendAuthEmail } from "@/lib/mailer";

export const runtime = "nodejs";

/**
 * POST /api/auth/resend-verification
 *
 * Re-sends the account confirmation email via the app's own SMTP (fast +
 * branded) instead of waiting on Supabase's slower provider. Always returns
 * { ok: true } to avoid account enumeration.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    const email = (body?.email || "").trim().toLowerCase();

    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return NextResponse.json(
        { error: "A valid email is required" },
        { status: 400 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase.auth.admin.generateLink({
      type: "signup",
      email,
      options: { redirectTo: `${baseUrl}/login` },
    });

    const actionLink = data?.properties?.action_link;
    if (error || !actionLink) {
      // Either the email is unknown or already confirmed — don't leak either.
      console.error(
        "resend-verification generateLink failed:",
        error?.message || "no action link returned"
      );
    } else {
      try {
        await sendAuthEmail({
          to: email,
          subject: "Confirm your Foster & Keys account",
          text: `Click this link to confirm your account:\n\n${actionLink}\n\nIf you didn't create a Foster & Keys account, you can safely ignore this email.`,
          html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#1e1e1e;">
  <h2 style="color:#1a3c5e;">Confirm your account</h2>
  <p>You're one click away from activating your Foster &amp; Keys dashboard.</p>
  <p style="margin:24px 0;">
    <a href="${actionLink}" style="display:inline-block;background:#1a3c5e;color:#ffffff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Confirm email</a>
  </p>
  <p style="font-size:13px;color:#666;">If the button doesn't work, copy this link into your browser:<br><a href="${actionLink}" style="word-break:break-all;">${actionLink}</a></p>
  <p style="font-size:13px;color:#666;">If you didn't create a Foster &amp; Keys account, you can safely ignore this email.</p>
</div>`,
        });
      } catch (mailErr) {
        console.error("resend-verification email send failed:", mailErr);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/auth/resend-verification error:", err);
    return NextResponse.json({ ok: true });
  }
}