-- 013: Newsletter subscribers
--
-- Backs the landing-footer newsletter form. Before this, the form had no
-- handler and submitting it did nothing.
--
-- Safe to re-run.

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'landing-footer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- One row per address, case-insensitively. The API turns the resulting unique
-- violation into a plain "you're already subscribed" reply.
CREATE UNIQUE INDEX IF NOT EXISTS idx_newsletter_subscribers_email
  ON public.newsletter_subscribers (lower(email));

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Anyone (signed in or not) may subscribe, because the form is on the public
-- landing page. Deliberately no SELECT/UPDATE/DELETE policy: the list is only
-- readable with the service role, so one visitor cannot enumerate or edit
-- another person's address.
DROP POLICY IF EXISTS "Anyone can subscribe to the newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to the newsletter"
  ON public.newsletter_subscribers FOR INSERT TO anon, authenticated
  WITH CHECK (true);

GRANT INSERT ON TABLE public.newsletter_subscribers TO anon, authenticated;
