import { notFound } from "next/navigation";
import { getSupabaseAdmin } from "@/lib/supabase";
import LeadIntakeForm from "@/components/LeadIntakeForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const supabase = getSupabaseAdmin();
  const { data: form } = await supabase
    .from("lead_forms")
    .select("slug, name")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  const title = form?.name || "Lead Intake";
  return { title: `${title} — Foster & Keys` };
}

export default async function IntakePage({ params }) {
  const { slug } = await params;
  const supabase = getSupabaseAdmin();

  const { data: form } = await supabase
    .from("lead_forms")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!form) notFound();

  const { data: account } = await supabase
    .from("accounts")
    .select("name, branding, status")
    .eq("id", form.account_id)
    .single();

  if (!account || account.status !== "active") notFound();

  const branding = {
    ...(account.branding || {}),
    ...(form.branding || {}),
  };

  return (
    <div
      className="page-wrapper"
      style={{ maxWidth: 620, paddingTop: 48, paddingBottom: 64 }}
    >
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <span
          style={{
            display: "inline-block",
            padding: "6px 14px",
            borderRadius: 99,
            background: "var(--primary-soft)",
            color: "var(--color-primary)",
            fontSize: ".72rem",
            fontWeight: 700,
            letterSpacing: ".12em",
            textTransform: "uppercase",
          }}
        >
          {form.name || "Lead Intake"}
        </span>
      </div>
      <LeadIntakeForm slug={form.slug} formName={account.name} branding={branding} />
      <p
        className="text-muted"
        style={{ textAlign: "center", fontSize: ".78rem", marginTop: 16 }}
      >
        Powered by Foster &amp; Keys
      </p>
    </div>
  );
}