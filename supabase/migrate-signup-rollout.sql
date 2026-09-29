-- ============================================================
-- Signup Rollout Migration
-- Ensures the columns/tables needed by the self-serve signup,
-- hosted intake forms, and onboarding wizard exist. Idempotent —
-- safe to run at any time over previous migrations.
-- ============================================================

-- 1. Account lifecycle / onboarding columns
ALTER TABLE accounts
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending'
  CHECK (status IN ('pending', 'active', 'suspended'));

ALTER TABLE accounts
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'owner'
  CHECK (role IN ('owner', 'admin', 'member'));

ALTER TABLE accounts
ADD COLUMN IF NOT EXISTS slug TEXT;

ALTER TABLE accounts
ADD COLUMN IF NOT EXISTS onboarding JSONB DEFAULT '{}';

ALTER TABLE accounts
ADD COLUMN IF NOT EXISTS branding JSONB DEFAULT '{}';

-- 2. Lead intake forms (hosted page at /in/:slug + webhook at /api/webhook/forms/:slug)
CREATE TABLE IF NOT EXISTS lead_forms (
  id             UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id     UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  slug           TEXT NOT NULL,
  name           TEXT DEFAULT 'Lead Intake',
  branding       JSONB DEFAULT '{}',
  webhook_secret TEXT,
  is_active      BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(account_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_lead_forms_account ON lead_forms(account_id);
CREATE INDEX IF NOT EXISTS idx_lead_forms_slug ON lead_forms(slug);

-- 3. Per-account Gmail configuration for inbound email intake
CREATE TABLE IF NOT EXISTS gmail_configs (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id      UUID NOT NULL UNIQUE REFERENCES accounts(id) ON DELETE CASCADE,
  gmail_user      TEXT,
  app_password    TEXT,
  folder          TEXT DEFAULT 'INBOX',
  subject_filter  TEXT DEFAULT '',
  is_active       BOOLEAN DEFAULT FALSE,
  last_polled_at  TIMESTAMPTZ,
  last_poll_error TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gmail_configs_account ON gmail_configs(account_id);
CREATE INDEX IF NOT EXISTS idx_gmail_configs_active ON gmail_configs(is_active) WHERE is_active = true;

-- 4. Backfill account lifecycle defaults so existing accounts keep working
UPDATE accounts
SET status = 'active', role = 'owner'
WHERE status IS NULL OR status = '';

UPDATE accounts a
SET slug = (
  SELECT LOWER(
    REGEXP_REPLACE(
      COALESCE(NULLIF(a.name, ''), 'account'),
      '[^a-z0-9]+', '-', 'gi'
    )
  ) || '-' || SUBSTRING(a.id::text, 1, 8)
)
WHERE a.slug IS NULL OR a.slug = '';

-- 5. Default intake form for every account that doesn't have one yet.
-- Slug matches the account slug so /in/:slug works immediately.
INSERT INTO lead_forms (account_id, slug, name)
SELECT id, slug, 'Lead Intake'
FROM accounts
WHERE NOT EXISTS (
  SELECT 1 FROM lead_forms f WHERE f.account_id = accounts.id
);

-- 6. Indexes (after backfill, to avoid slowdowns on tiny tables)
CREATE INDEX IF NOT EXISTS idx_accounts_status ON accounts(status);
CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_slug ON accounts(slug);

-- 7. Summary
SELECT
  (SELECT COUNT(*) FROM accounts) AS total_accounts,
  (SELECT COUNT(*) FROM accounts WHERE status = 'active') AS active_accounts,
  (SELECT COUNT(*) FROM accounts WHERE slug IS NOT NULL) AS accounts_with_slug,
  (SELECT COUNT(*) FROM lead_forms) AS total_forms