-- 012: Private coursework storage
--
-- Fixes three things found in the storage audit:
--   1. The live `coursework` bucket is public even though 002 declared it
--      private, so every uploaded document is anonymously downloadable.
--   2. Documents store a public URL instead of a storage object key.
--   3. Deleting a document leaves its storage object behind.
--
-- Safe to re-run.

-- ── 1. Reconcile the bucket with the intended private configuration ──────────
-- 002 used ON CONFLICT DO NOTHING, so a bucket that already existed as public
-- was never corrected. Force it.
UPDATE storage.buckets
SET public = false
WHERE id = 'coursework';

-- Recreate the object policies idempotently. Postgres has no
-- CREATE POLICY IF NOT EXISTS, so 002 could not be re-run to repair drift.
-- Path convention is `<user_id>/<timestamp>.<ext>`, so folder[1] is the owner.
DROP POLICY IF EXISTS "Users can upload their own files" ON storage.objects;
CREATE POLICY "Users can upload their own files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'coursework' AND
    auth.uid() = (storage.foldername(name))[1]::uuid
  );

DROP POLICY IF EXISTS "Users can view their own files" ON storage.objects;
CREATE POLICY "Users can view their own files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'coursework' AND
    auth.uid() = (storage.foldername(name))[1]::uuid
  );

DROP POLICY IF EXISTS "Users can delete their own files" ON storage.objects;
CREATE POLICY "Users can delete their own files"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'coursework' AND
    auth.uid() = (storage.foldername(name))[1]::uuid
  );

-- ── 2. Store the object key, not a public URL ────────────────────────────────
ALTER TABLE public.documents
  ADD COLUMN IF NOT EXISTS storage_path TEXT;

-- Backfill from the legacy public URLs. Historic values look like
--   https://<ref>.supabase.co/storage/v1/object/public/coursework/<uid>/<ts>.<ext>
-- and we want just `<uid>/<ts>.<ext>`.
UPDATE public.documents
SET storage_path = regexp_replace(
      file_url,
      '^.*/storage/v1/object/(?:public|sign|authenticated)/coursework/',
      ''
    )
WHERE storage_path IS NULL
  AND file_url LIKE '%/coursework/%';

-- Any row whose file_url was never a coursework URL (e.g. seeded fixtures)
-- keeps a NULL storage_path and is surfaced by the reconciliation report.

-- New uploads no longer write file_url at all.
ALTER TABLE public.documents
  ALTER COLUMN file_url DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_documents_storage_path
  ON public.documents (storage_path)
  WHERE storage_path IS NOT NULL;

-- ── 3. Retryable storage cleanup queue ──────────────────────────────────────
-- When a document row is deleted but its storage object could not be removed
-- (network blip, transient storage error), we record the orphan here instead of
-- silently leaking the file.
CREATE TABLE IF NOT EXISTS public.storage_cleanup_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bucket TEXT NOT NULL DEFAULT 'coursework',
  storage_path TEXT NOT NULL,
  document_id UUID,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'done', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_attempt_at TIMESTAMPTZ
);

-- One outstanding task per object; re-deleting the same path is a no-op.
CREATE UNIQUE INDEX IF NOT EXISTS idx_storage_cleanup_pending_path
  ON public.storage_cleanup_tasks (bucket, storage_path)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS idx_storage_cleanup_pending
  ON public.storage_cleanup_tasks (status, created_at)
  WHERE status = 'pending';

ALTER TABLE public.storage_cleanup_tasks ENABLE ROW LEVEL SECURITY;

-- Users may enqueue cleanup for their own objects (the delete route runs with
-- the caller's session). Only the service role drains the queue, and it bypasses
-- RLS — so there is deliberately no SELECT/UPDATE policy for end users.
DROP POLICY IF EXISTS "Users can enqueue own storage cleanup" ON public.storage_cleanup_tasks;
CREATE POLICY "Users can enqueue own storage cleanup"
  ON public.storage_cleanup_tasks FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
