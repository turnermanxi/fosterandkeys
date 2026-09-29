import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sendAuthEmail } from "@/lib/mailer";

export const runtime = "nodejs";

/**
 * POST /api/auth/forgot-password
 *
 * Generates a Supabase password-recovery link and emails it via the app's
 * own SMTP (fast + branded). Always returns { ok: true } even when the email
 * doesn't exist, to avoid account enumeration.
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
      type: "recovery",
      email,
      options: { redirectTo: `${baseUrl}/reset-password` },
    });

    const actionLink = data?.properties?.action_link;
    if (error || !actionLink) {
      console.error(
        "forgot-password generateLink failed:",
        error?.message || "no action link returned"
      );
    } else {
      try {
        await sendAuthEmail({
          to: email,
          subject: "Reset your Foster & Keys password",
          text: `Click this link to reset your password:\n\n${actionLink}\n\nIf you didn't request this, you can safely ignore this email.`,
          html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#1e1e1e;">
  <h2 style="color:#1a3c5e;">Reset your password</h2>
  <p>We received a request to reset your Foster &amp; Keys password. Click the button below to choose a new one. The link expires in 30 minutes.</p>
  <p style="margin:24px 0;">
    <a href="${actionLink}" style="display:inline-block;background:#1a3c5e;color:#ffffff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;">Reset password</a>
  </p>
  <p style="font-size:13px;color:#666;">If the button doesn't work, copy this link into your browser:<br><a href="${actionLink}" style="word-break:break-all;">${actionLink}</a></p>
  <p style="font-size:13px;color:#666;">If you didn't request this, you can safely ignore this email.</p>
</div>`,
        });
      } catch (mailErr) {
        console.error("forgot-password email send failed:", mailErr);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/auth/forgot-password error:", err);
    return NextResponse.json({ ok: true });
  }
}