-- 014: Email unsubscribes
--
-- One row per address that opted out of optional SkillsSync mail
-- (newsletter and product notifications). Security mail still sends.
-- Service role only — no public policies.

CREATE TABLE IF NOT EXISTS public.email_unsubscribes (
  email TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.email_unsubscribes ENABLE ROW LEVEL SECURITY;
