export const metadata = {
  title: "Terms of Service — Foster & Keys by Kinexis",
};

const SECTION = { marginBottom: 26 };
const H2 = { fontSize: "1.05rem", marginBottom: 8, color: "var(--color-primary)" };

export default function TermsPage() {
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
          Terms of Service
        </h1>
        <p className="text-muted" style={{ marginBottom: 28, fontSize: ".9rem" }}>
          Effective {new Date().toLocaleDateString()}
        </p>

        <div style={SECTION}>
          <h2 style={H2}>1. The service</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            Foster &amp; Keys (the &ldquo;Service&rdquo;) is a lead intake,
            scoring, matching and management tool for property managers and real
            estate agents, operated by Kinexis (&ldquo;we&rdquo;,
            &ldquo;us&rdquo;). These terms govern your use of the Service.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>2. Accounts</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            You are responsible for maintaining the confidentiality of your login
            credentials and for all activity under your account. You must provide
            accurate registration information. We may suspend or terminate access
            for conduct that violates these terms or endangers the Service.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>3. Your data &amp; content</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            You own the data you enter into the Service (leads, properties,
            emails, templates). You grant us the limited right to store, process
            and transmit that data solely to provide the Service. We do not sell
            your data or your clients&apos; data.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>4. Acceptable use</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            You agree not to use the Service to transmit unsolicited bulk email,
            process data you lack rights to, attempt unauthorized access, or
            interfere with the Service for other users.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>5. Availability</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            We aim for high availability but do not guarantee uninterrupted
            access. The Service is provided &ldquo;as is&rdquo; without warranties
            of any kind, and our liability is limited to the amount paid for the
            Service in the 12 months preceding a claim.
          </p>
        </div>

        <div style={SECTION}>
          <h2 style={H2}>6. Changes</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            We may update these terms from time to time. Material changes will be
            communicated through the Service. Continued use after changes
            constitutes acceptance.
          </p>
        </div>

        <div>
          <h2 style={H2}>7. Contact</h2>
          <p className="text-muted" style={{ fontSize: ".92rem" }}>
            Questions about these terms:{" "}
            <a href="mailto:hello@kinexis.studio">hello@kinexis.studio</a>
          </p>
        </div>
      </div>
    </div>
  );
}