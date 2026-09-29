import landing from "./landing.module.css";
import {
  IconBolt,
  IconCalendar,
  IconChart,
  IconCheck,
  IconHouse,
  IconKey,
  IconMail,
  IconShield,
  IconSparkle,
} from "@/components/landing/icons";

const YEAR = new Date().getFullYear();
const EMAIL = "hello@kinexis.studio";

const SCORE_RING_R = 20;
const SCORE_RING_C = 2 * Math.PI * SCORE_RING_R;
const SCORE = 92;
const SCORE_FRACTION = SCORE / 100;

function ScoreRing() {
  return (
    <svg className={landing.ring} width="52" height="52" viewBox="0 0 52 52">
      <circle
        className={landing.ringTrack}
        cx="26"
        cy="26"
        r={SCORE_RING_R}
        strokeWidth="4"
        fill="none"
      />
      <circle
        className={landing.ringValue}
        cx="26"
        cy="26"
        r={SCORE_RING_R}
        strokeWidth="4"
        fill="none"
        strokeDasharray={`${SCORE_FRACTION * SCORE_RING_C} ${SCORE_RING_C}`}
        strokeLinecap="round"
        transform="rotate(-90 26 26)"
      />
      <text className={landing.ringText} x="26" y="29" textAnchor="middle">
        {SCORE}
      </text>
    </svg>
  );
}

export default function Home() {
  return (
    <div className={landing.shell}>
      {/* ---------- Nav ---------- */}
      <nav className={landing.nav} aria-label="Primary">
        <div className={landing.navInner}>
          <a href="#top" className={landing.brand}>
            <span className={landing.brandMark}>FK</span>
            <span className={landing.brandName}>Foster &amp; Keys</span>
          </a>
          <div className={landing.navLinks}>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className={landing.navCta}>
            <a href="/login" className={landing.navGhost}>
              Sign in
            </a>
            <a href="/signup" className={`${landing.ctaBtn} ${landing.sizeMd}`}>
              Get started
            </a>
          </div>
        </div>
      </nav>

      <main id="top">
        {/* ---------- Hero ---------- */}
        <section className={landing.hero}>
          <div className={landing.heroBg} aria-hidden="true" />
          <div className={landing.heroGrid}>
            <div>
              <span className={landing.eyebrow}>
                <IconSparkle size={14} sw={2} />
                For property managers &amp; real estate agents
              </span>
              <h1 className={landing.heroTitle}>
                Every lead, scored, matched &amp; followed up —{" "}
                <em>automatically.</em>
              </h1>
              <p className={landing.heroSub}>
                Send clients one link. Foster &amp; Keys turns every response into
                a scored, property-matched lead and runs the whole pipeline —
                first reply to signed lease.
              </p>
              <div className={landing.heroCta}>
                <a
                  href="/signup"
                  className={`${landing.ctaBtn} ${landing.sizeLg}`}
                >
                  Get started — it&apos;s free
                </a>
                <a
                  href="#how"
                  className={`${landing.ctaGhost} ${landing.sizeLg}`}
                >
                  See how it works
                </a>
              </div>
              <div className={landing.heroTrust}>
                <span>
                  <IconCheck className={landing.trustTick} size={15} sw={2.2} />
                  Under 1-minute first reply
                </span>
                <span>
                  <IconCheck className={landing.trustTick} size={15} sw={2.2} />
                  Set up in under a minute
                </span>
                <span>
                  <IconCheck className={landing.trustTick} size={15} sw={2.2} />
                  No credit card
                </span>
              </div>
            </div>

            {/* Product mock */}
            <div className={landing.heroVisual}>
              <IconSparkle className={landing.sparkA} sw={1.3} />
              <div className={landing.floatChip + " " + landing.chipTop}>
                <IconCheck size={15} sw={2.4} /> Auto-reply sent
              </div>
              <div className={landing.heroCard}>
                <div className={landing.cardTop}>
                  <span className={landing.cardLabel}>New lead</span>
                  <span className={landing.ringWrap}>
                    <span className={landing.ringLabel}>Match</span>
                    <ScoreRing />
                  </span>
                </div>
                <div className={landing.leadName}>Jordan Murphy</div>
                <div className={landing.leadMeta}>
                  $1,200–$1,700 /mo · 2 bed · North Dallas · Next month
                </div>
                <div className={landing.matches}>
                  <div className={landing.matchRow}>
                    <span className={landing.matchInfo}>
                      <span className={landing.matchName}>The Meridian</span>
                      <span className={landing.matchUnit}>2 bed · 1,020 sqft</span>
                    </span>
                    <span className={landing.matchScore}>96</span>
                  </div>
                  <div className={landing.matchRow}>
                    <span className={landing.matchInfo}>
                      <span className={landing.matchName}>Foster Lofts</span>
                      <span className={landing.matchUnit}>2 bed · 950 sqft</span>
                    </span>
                    <span className={landing.matchScore}>88</span>
                  </div>
                  <div className={landing.matchRow}>
                    <span className={landing.matchInfo}>
                      <span className={landing.matchName}>Cedar Ridge</span>
                      <span className={landing.matchUnit}>2 bed · 1,100 sqft</span>
                    </span>
                    <span className={landing.matchScore}>84</span>
                  </div>
                </div>
                <div className={landing.cardFoot}>
                  <span className={landing.cardFootText}>
                    Ready to send options &amp; book a tour
                  </span>
                  <span className={landing.autoBadge}>
                    <IconBolt size={15} sw={1.8} />
                    Scored by FK
                  </span>
                </div>
              </div>
              <div className={landing.floatChip + " " + landing.chipBottom}>
                <IconCalendar size={15} sw={1.8} /> Tour requested
              </div>
              <IconSparkle className={landing.sparkB} sw={1.4} />
            </div>
          </div>
        </section>

        {/* ---------- Metric strip ---------- */}
        <section className={landing.metricStrip}>
          <div className={landing.metricInner}>
            <div className={landing.metric}>
              <div className={landing.metricValue}>
                &lt;1<span>m</span>
              </div>
              <div className={landing.metricLabel}>
                The moment a lead submits, they get a warm reply — automatic.
              </div>
            </div>
            <div className={landing.metric}>
              <div className={landing.metricValue}>
                60<span>s</span>
              </div>
              <div className={landing.metricLabel}>
                From signup to your branded intake link, ready to share.
              </div>
            </div>
            <div className={landing.metric}>
              <div className={landing.metricValue}>
                1<span> link</span>
              </div>
              <div className={landing.metricLabel}>
                Form, web or email — every channel lands as a scored lead.
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Features ---------- */}
        <section id="features" className={landing.section}>
          <div className={landing.sectionHead}>
            <span className={landing.sectionEyebrow}>Features</span>
            <h2 className={landing.sectionTitle}>
              Everything between &ldquo;is it available?&rdquo; and a signed lease
            </h2>
            <p className={landing.sectionSub}>
              No CRM roulette, no spreadsheets, no leads going cold in the inbox.
              One place that does the work a good assistant would.
            </p>
          </div>
          <div className={landing.bento}>
            <div className={landing.bentoCard}>
              <span className={landing.iconTile}>
                <IconMail size={22} />
              </span>
              <h3 className={landing.bentoTitle}>Instant first reply</h3>
              <p className={landing.bentoDesc}>
                A new submission gets a warm acknowledgement in seconds — before
                you&apos;ve even picked up the phone. No lead waits to hear
                they&apos;ve been heard.
              </p>
            </div>
            <div className={landing.bentoCard}>
              <span className={landing.iconTile}>
                <IconChart size={22} />
              </span>
              <h3 className={landing.bentoTitle}>Scored lead queue</h3>
              <p className={landing.bentoDesc}>
                Budget, location, timing and history are weighed against your
                inventory and ranked — so you always know who to call first.
              </p>
            </div>
            <div className={landing.bentoCard}>
              <span className={landing.iconTile}>
                <IconKey size={22} />
              </span>
              <h3 className={landing.bentoTitle}>Match before you call</h3>
              <p className={landing.bentoDesc}>
                Every lead is matched to the units that actually fit — deposits,
                pet and vetting policy included — with a plain-English summary.
              </p>
            </div>
            <div className={landing.bentoCard}>
              <span className={landing.iconTile}>
                <IconCalendar size={22} />
              </span>
              <h3 className={landing.bentoTitle}>One pipeline, tour to lease</h3>
              <p className={landing.bentoDesc}>
                Tours, reschedules, applications and decisions flow through a
                single timeline. Six hours of silence? You&apos;ll know first.
              </p>
            </div>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" className={landing.section}>
          <div className={landing.sectionHead}>
            <span className={landing.sectionEyebrow}>How it works</span>
            <h2 className={landing.sectionTitle}>Three steps. That&apos;s it.</h2>
            <p className={landing.sectionSub}>
              Built for books of business, not just a single inbox.
            </p>
          </div>
          <div className={landing.steps}>
            <div className={landing.step}>
              <span className={landing.stepNum}>01</span>
              <h3 className={landing.stepTitle}>Share your link</h3>
              <p className={landing.stepDesc}>
                Your branded intake form is ready the moment you sign up. Text it,
                link it, embed it anywhere.
              </p>
            </div>
            <div className={landing.step}>
              <span className={landing.stepNum}>02</span>
              <h3 className={landing.stepTitle}>We score &amp; match</h3>
              <p className={landing.stepDesc}>
                Every response becomes a scored lead, matched against your real
                inventory — deposits and policy included.
              </p>
            </div>
            <div className={landing.step}>
              <span className={landing.stepNum}>03</span>
              <h3 className={landing.stepTitle}>You close</h3>
              <p className={landing.stepDesc}>
                Send matched properties, book tours, chase applications — all from
                one dashboard that won&apos;t let you forget.
              </p>
            </div>
          </div>
        </section>

        {/* ---------- CTA band ---------- */}
        <section className={landing.ctaBand}>
          <IconKey className={landing.ctaKey} sw={1.2} />
          <IconHouse className={landing.ctaHouse} sw={1.2} />
          <div className={landing.ctaInner}>
            <h2 className={landing.ctaTitle}>
              Stop chasing leads. <em>Start signing leases.</em>
            </h2>
            <p className={landing.ctaSub}>
              Create your account and your intake link will be live in under a
              minute. First lead or first hundred — the pipeline stays the same.
            </p>
            <a
              href="/signup"
              className={`${landing.ctaBtn} ${landing.sizeLg}`}
            >
              Get started free
            </a>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className={landing.section}>
          <div className={landing.sectionHead}>
            <span className={landing.sectionEyebrow}>FAQ</span>
            <h2 className={landing.sectionTitle}>Straight answers</h2>
          </div>
          <div className={landing.faqList}>
            <details className={landing.faqItem}>
              <summary>Do I keep my listings and Google form?</summary>
              <div className={landing.faqBody}>
                Yes. Your website links stay as they are — we connect through a
                webhook or replace a Google Form with an equivalent hosted one.
                Nothing gets migrated away from you.
              </div>
            </details>
            <details className={landing.faqItem}>
              <summary>Who sends the first email?</summary>
              <div className={landing.faqBody}>
                The app sends an instant acknowledgement so the lead feels
                handled. The personal reply, with their matched properties, is
                still yours — one click from the dashboard.
              </div>
            </details>
            <details className={landing.faqItem}>
              <summary>Is this just for multi-family?</summary>
              <div className={landing.faqBody}>
                It&apos;s built for DFW property managers and agents running real
                books of business — single family, multi-family, or a mix. You
                bring the inventory; we handle the flow.
              </div>
            </details>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className={landing.footer}>
        <div className={landing.footerInner}>
          <div className={landing.footerGrid}>
            <div>
              <a href="#top" className={landing.footerBrand}>
                <span className={landing.brandMark}>FK</span>
                <span className={landing.brandName}>Foster &amp; Keys</span>
              </a>
              <p className={landing.footerTagline}>
                Lead intelligence for property managers — every inquiry scored,
                matched and followed up until it leases.
              </p>
            </div>
            <div className={landing.footerCol}>
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#how">How it works</a>
              <a href="/login">Sign in</a>
              <a href="/signup">Get started</a>
            </div>
            <div className={landing.footerCol}>
              <h4>Company</h4>
              <a href={`mailto:${EMAIL}`}>Contact</a>
              <a href={`mailto:${EMAIL}`}>Built by Kinexis</a>
            </div>
            <div className={landing.footerCol}>
              <h4>Legal</h4>
              <a href="/privacy">Privacy</a>
              <a href="/terms">Terms</a>
            </div>
          </div>
          <div className={landing.footerBottom}>
            <span>© {YEAR} Kinexis · All rights reserved.</span>
            <span className={landing.footerMade}>
              <IconShield size={14} sw={1.8} /> Handcrafted by Kinexis for
              Foster &amp; Keys
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}