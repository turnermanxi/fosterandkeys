import { getSupabaseAdmin } from "@/lib/supabase";

export const rawBaseUrl = () =>
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export function formUrls(form) {
  return {
    hosted_url: `${rawBaseUrl()}/in/${form.slug}`,
    webhook_url: `${rawBaseUrl()}/api/webhook/forms/${form.slug}`,
  };
}

/**
 * Fetch an account's default (first active) lead form.
 */
export async function getDefaultForm(accountId) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("lead_forms")
    .select("*")
    .eq("account_id", accountId)
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

/**
 * Ensure an account has a default lead form, deriving the slug from the
 * account slug if one doesn't exist yet. Returns the form.
 */
export async function ensureDefaultForm(accountId) {
  const supabase = getSupabaseAdmin();
  const existing = await getDefaultForm(accountId);
  if (existing) return existing;

  const { data: account } = await supabase
    .from("accounts")
    .select("slug, name")
    .eq("id", accountId)
    .single();

  const slug = account?.slug || `intake-${String(accountId).slice(0, 8)}`;
  const { data: form, error } = await supabase
    .from("lead_forms")
    .insert({ account_id: accountId, slug, name: "Lead Intake" })
    .select("*")
    .single();

  if (error) throw error;
  return form;
}