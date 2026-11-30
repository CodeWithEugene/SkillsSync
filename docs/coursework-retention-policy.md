# Coursework Retention Policy

Status: **active** · Applies to: the `coursework` storage bucket and the `documents` table

## What we store

When a user uploads a document we keep two separate things:

| Thing | Where | Contains |
|---|---|---|
| The original file | `coursework` bucket, at `<user_id>/<timestamp>.<ext>` | The user's actual coursework — the sensitive part |
| The extraction result | `extracted_skills` rows | Skill names, categories, confidence scores, and short quoted evidence |

These have different lifetimes on purpose. The file is raw personal data with a
narrow purpose: it exists so the AI can read it once. The extracted skills are
the product the user came for, and they remain useful long after the source file
does.

## The policy

**1. Original files are retained for 24 months from upload, then deleted.**

24 months covers a typical academic year plus a full graduate job-hunting cycle,
which is the window in which a user might plausibly re-run analysis or download
their own document. Past that, the file is dead weight: it carries real privacy
risk and no longer serves the user.

Configurable via `COURSEWORK_RETENTION_DAYS` (default `730`).

**2. Extracted skills, readiness scores and history snapshots are retained
indefinitely**, until the user deletes them or closes their account.

These are derived, much lower-risk, and they are the user's record of progress.
Deleting them because a source file expired would silently degrade profiles and
break the skill timeline.

**3. Deleting a document deletes its file immediately.**

Not on the retention schedule — immediately, in the same request. If the storage
removal fails, a row is written to `storage_cleanup_tasks` and retried. See
[server/src/api/documents/[id]/route.ts](../server/src/api/documents/%5Bid%5D/route.ts).

Note that deleting a document does **not** retract the skills already extracted
from it: `extracted_skills.document_id` is `ON DELETE CASCADE` in
[server/database/001_create_tables.sql](../server/database/001_create_tables.sql), so those rows
do go with it. Users who want to keep the skills should not delete the document.

**4. Account deletion removes everything.**

`user_goals`, `upload_payments` and `storage_cleanup_tasks` cascade from
`auth.users`. Storage objects do not cascade, so account deletion must be
followed by a reconciliation run, which will find the user's objects orphaned and
remove them.

**5. Nothing is retained in a publicly readable location, ever.**

The bucket is private. Files are reached only via a server-side download or a
60-second signed URL issued to the owner. No public URL is generated or stored.

## Enforcement

| Mechanism | Covers | Cadence |
|---|---|---|
| `DELETE /api/documents/<id>` | User-initiated deletion | Immediate |
| `storage_cleanup_tasks` queue | Deletions where storage failed | Retried by the job below, up to 5 attempts |
| `npm run storage:reconcile` | Orphans, missing files, queue drain | Recommended monthly |
| `npm run storage:reconcile -- --apply --retention` | The 24-month expiry above | Recommended monthly |

The retention sweep is **not** automated in this repo — it is a deliberate manual
step, because deleting user files is irreversible and the first runs should be
reviewed. Run without `--apply` to see exactly what would be removed.

To automate later, schedule the same command; it is idempotent.

## Open items

- Users are not currently notified before their files expire. Worth adding an
  email at the 23-month mark if retention is automated.
- There is no user-facing "download my original file" affordance yet, although
  the endpoint exists (`GET /api/documents/<id>/download`).
