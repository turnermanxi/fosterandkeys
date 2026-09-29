export const metadata = {
  title: "Privacy Policy — Foster & Keys by Kinexis",
};

const SECTION = { marginBottom: 26 };
const H2 = { fontSize: "1.05rem", marginBottom: 8, color: "var(--color-primary)" };

export default function PrivacyPage() {
  return (
    <div className="page-wrapper" style={{ maxWidth: 760 }}>
      <div className="card">
        <h1
          style={{
            fontSize: "1.6rem",
            color: "var(--color-primary)",
            marginBottom: 6,
          }}
        >
          Privacy Policy
        </h1>
        <p className="text-muted" style={{ marginBottom: 28, fontSize: ".9rem" }}>
          Effective {new Date().toLocaleDateString()}
        </p>

        <div style={SECTION}>
          <h2 style={H2}>1. What we collect</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            When you create an account we collect your name and email. When leads
            submit your intake forms, we collect and store the information they
            provide so it can be processed on your behalf. We do not collect
            payment card information.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>2. How we use it</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            Your data is used to operate the Service: scoring and matching leads,
            sending requested emails, and syncing your properties. We use
            third-party processors (e.g. Supabase for hosting, OpenAI for
            scoring/parsing, Google for email) solely for this purpose.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>3. What we don&apos;t do</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            We do not sell, rent or trade your data or your clients&apos; data.
            We do not use lead data to advertise to your clients. We do not
            disclose data except to provide the Service or as required by law.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>4. Sharing with your clients&apos; consent</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            The Service may email leads at your direction (auto-replies, results,
            tour confirmations, applications). You are responsible for obtaining
            any consent required from your leads before using the Service with
            them.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>5. Retention &amp; deletion</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            We keep your data while your account is active. You can request
            deletion of your account and data at any time by contacting us, and
            we will remove it within a reasonable period, subject to backups and
            legal requirements.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>6. Security</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            Data is stored in managed infrastructure (Supabase) with encryption
            at rest and in transit. Access to the system is restricted to
            authorized personnel.
          </p>
        </div>

        <div>
          <h2 style={H2}>7. Contact</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            Questions or deletion requests:{" "}
            <a href="mailto:hello@kinexis.studio">hello@kinexis.studio</a>
          </p>
        </div>
      </div>
    </div>
  );
}