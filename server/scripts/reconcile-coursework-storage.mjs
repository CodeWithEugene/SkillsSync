#!/usr/bin/env node
/**
 * Reconcile the private `coursework` bucket against the `documents` table.
 *
 * Reports (and optionally fixes) three kinds of drift:
 *
 *   ORPHANED   — an object in the bucket with no document row pointing at it.
 *   MISSING    — a document row whose object is not in the bucket.
 *   UNMAPPED   — a document row with no usable storage_path at all.
 *
 * It also drains the storage_cleanup_tasks retry queue, and lists objects past
 * the retention window (see docs/coursework-retention-policy.md).
 *
 * Usage:
 *   node server/scripts/reconcile-coursework-storage.mjs                 # dry run, report only
 *   node server/scripts/reconcile-coursework-storage.mjs --apply         # act on findings
 *   node server/scripts/reconcile-coursework-storage.mjs --apply --retention
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (service role,
 * because it must see every user's rows and objects).
 */
import { createClient } from "@supabase/supabase-js"
import { readFileSync, existsSync } from "fs"
import { fileURLToPath } from "url"
import { dirname, join } from "path"

const __dirname = dirname(fileURLToPath(import.meta.url))

// Load client/.env if present, where Next.js reads env vars
const envPath = join(__dirname, "..", "..", "client", ".env")
if (existsSync(envPath)) {
  const env = readFileSync(envPath, "utf8")
  for (const line of env.split("\n")) {
    const m = line.match(/^([^#=]+)=(.*)$/)
    if (m) {
      const val = m[2].trim().replace(/^["']|["']$/g, "")
      if (!process.env[m[1].trim()]) process.env[m[1].trim()] = val
    }
  }
}

const BUCKET = "coursework"
const RETENTION_DAYS = Number(process.env.COURSEWORK_RETENTION_DAYS || 730)

const APPLY = process.argv.includes("--apply")
const CHECK_RETENTION = process.argv.includes("--retention")

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
      "Both are required: this job reads across all users, so it needs the service role."
  )
  process.exit(1)
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

/** List every object in the bucket. Storage list() is per-prefix and paginated. */
async function listAllObjects() {
  const objects = []

  // Top level of the bucket is one folder per user id.
  const { data: folders, error } = await admin.storage
    .from(BUCKET)
    .list("", { limit: 1000 })
  if (error) throw new Error(`Could not list bucket root: ${error.message}`)

  for (const folder of folders ?? []) {
    // Real files have an id; folders are synthetic entries with id === null.
    if (folder.id) {
      objects.push({ path: folder.name, updatedAt: folder.updated_at, size: folder.metadata?.size })
      continue
    }

    let offset = 0
    for (;;) {
      const { data: files, error: listError } = await admin.storage
        .from(BUCKET)
        .list(folder.name, { limit: 100, offset })
      if (listError) {
        throw new Error(`Could not list ${folder.name}: ${listError.message}`)
      }
      if (!files || files.length === 0) break
      for (const file of files) {
        if (!file.id) continue
        objects.push({
          path: `${folder.name}/${file.name}`,
          updatedAt: file.updated_at ?? file.created_at,
          size: file.metadata?.size,
        })
      }
      if (files.length < 100) break
      offset += files.length
    }
  }

  return objects
}

/** Derive an object key from a legacy public URL. Mirrors src/lib/coursework-storage.ts. */
function pathFromLegacyUrl(value) {
  if (!value) return null
  if (!value.includes("://")) return value.replace(/^\/+/, "") || null
  const m = value.match(
    /\/storage\/v1\/object\/(?:public|sign|authenticated)\/coursework\/(.+?)(?:\?|$)/
  )
  if (!m) return null
  try {
    return decodeURIComponent(m[1])
  } catch {
    return m[1]
  }
}

async function fetchAllDocuments() {
  const rows = []
  const PAGE = 1000
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await admin
      .from("documents")
      .select("id, user_id, filename, status, storage_path, file_url, upload_date")
      .order("upload_date", { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(`Could not read documents: ${error.message}`)
    if (!data || data.length === 0) break
    rows.push(...data)
    if (data.length < PAGE) break
  }
  return rows
}

/** Verify the bucket really is private before reporting anything else. */
async function checkBucketPrivate() {
  const { data, error } = await admin.storage.getBucket(BUCKET)
  if (error) {
    console.log(`  ! Could not read bucket config: ${error.message}`)
    return
  }
  if (data?.public) {
    console.log("  ✗ BUCKET IS PUBLIC — run server/database/012_private_coursework_storage.sql")
    if (APPLY) {
      const { error: updateError } = await admin.storage.updateBucket(BUCKET, { public: false })
      console.log(
        updateError
          ? `    could not flip to private: ${updateError.message}`
          : "    → set to private"
      )
    }
  } else {
    console.log("  ✓ bucket is private")
  }
}

/** Retry anything the delete route could not remove at the time. */
async function drainCleanupQueue() {
  const { data: tasks, error } = await admin
    .from("storage_cleanup_tasks")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(500)

  if (error) {
    console.log(`  ! Could not read cleanup queue: ${error.message}`)
    return
  }
  if (!tasks || tasks.length === 0) {
    console.log("  ✓ no pending cleanup tasks")
    return
  }

  console.log(`  ${tasks.length} pending cleanup task(s)`)
  if (!APPLY) return

  for (const task of tasks) {
    const { error: removeError } = await admin.storage
      .from(task.bucket || BUCKET)
      .remove([task.storage_path])

    const attempts = (task.attempts ?? 0) + 1
    if (removeError) {
      // Give up after 5 tries so a permanently bad path stops being retried,
      // but keep it visible as 'failed' rather than deleting the evidence.
      await admin
        .from("storage_cleanup_tasks")
        .update({
          attempts,
          last_error: removeError.message.slice(0, 500),
          last_attempt_at: new Date().toISOString(),
          status: attempts >= 5 ? "failed" : "pending",
        })
        .eq("id", task.id)
      console.log(`    ✗ ${task.storage_path}: ${removeError.message}`)
    } else {
      await admin
        .from("storage_cleanup_tasks")
        .update({ attempts, status: "done", last_attempt_at: new Date().toISOString() })
        .eq("id", task.id)
      console.log(`    ✓ removed ${task.storage_path}`)
    }
  }
}

async function run() {
  console.log(`\nCoursework storage reconciliation — ${APPLY ? "APPLY" : "DRY RUN"}\n`)

  console.log("Bucket configuration")
  await checkBucketPrivate()

  console.log("\nRetry queue")
  await drainCleanupQueue()

  const [objects, documents] = await Promise.all([listAllObjects(), fetchAllDocuments()])

  const objectPaths = new Set(objects.map((o) => o.path))
  const referenced = new Set()
  const unmapped = []
  const missing = []

  for (const doc of documents) {
    const path = doc.storage_path ?? pathFromLegacyUrl(doc.file_url)
    if (!path) {
      unmapped.push(doc)
      continue
    }
    referenced.add(path)
    if (!objectPaths.has(path)) missing.push({ ...doc, path })
  }

  const orphaned = objects.filter((o) => !referenced.has(o.path))

  console.log(
    `\nInventory\n  ${objects.length} object(s) in bucket\n  ${documents.length} document row(s)`
  )

  // ── Orphaned objects: safe to delete, nothing references them ──────────────
  console.log(`\nOrphaned objects (in bucket, no document row): ${orphaned.length}`)
  for (const o of orphaned) {
    console.log(`  - ${o.path}${o.size ? ` (${o.size} bytes)` : ""}`)
  }
  if (orphaned.length > 0 && APPLY) {
    // Remove in batches; the storage API accepts multiple keys per call.
    for (let i = 0; i < orphaned.length; i += 100) {
      const batch = orphaned.slice(i, i + 100).map((o) => o.path)
      const { error } = await admin.storage.from(BUCKET).remove(batch)
      console.log(
        error ? `  ✗ batch failed: ${error.message}` : `  ✓ deleted ${batch.length} object(s)`
      )
    }
  }

  // ── Missing files: the row outlived its object ────────────────────────────
  // These are NOT deleted. Skills already extracted from them are still valid
  // and still linked, so destroying the row would lose real user data. We mark
  // them FAILED so the UI stops implying the file is retrievable.
  console.log(`\nDocument rows whose file is missing: ${missing.length}`)
  for (const d of missing) {
    console.log(`  - ${d.id} "${d.filename}" [${d.status}] → ${d.path}`)
  }
  if (missing.length > 0 && APPLY) {
    const ids = missing.filter((d) => d.status !== "FAILED").map((d) => d.id)
    if (ids.length === 0) {
      console.log("  ✓ all already marked FAILED")
    } else {
      const { error } = await admin.from("documents").update({ status: "FAILED" }).in("id", ids)
      console.log(
        error
          ? `  ✗ could not mark FAILED: ${error.message}`
          : `  ✓ marked ${ids.length} row(s) FAILED (rows and extracted skills kept)`
      )
    }
  }

  // ── Rows with no object key at all ────────────────────────────────────────
  console.log(`\nDocument rows with no storage path: ${unmapped.length}`)
  for (const d of unmapped) {
    console.log(`  - ${d.id} "${d.filename}" [${d.status}] file_url=${d.file_url ?? "NULL"}`)
  }
  if (unmapped.length > 0) {
    console.log(
      "  → These predate the private-bucket migration or were seeded. Review manually;\n" +
        "    the job will not guess a path for them."
    )
  }

  // ── Retention ─────────────────────────────────────────────────────────────
  if (CHECK_RETENTION) {
    const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000
    const expired = objects.filter((o) => o.updatedAt && new Date(o.updatedAt).getTime() < cutoff)
    console.log(
      `\nObjects older than the ${RETENTION_DAYS}-day retention window: ${expired.length}`
    )
    for (const o of expired) console.log(`  - ${o.path} (${o.updatedAt})`)
    if (expired.length > 0 && APPLY) {
      for (let i = 0; i < expired.length; i += 100) {
        const batch = expired.slice(i, i + 100).map((o) => o.path)
        const { error } = await admin.storage.from(BUCKET).remove(batch)
        console.log(
          error ? `  ✗ batch failed: ${error.message}` : `  ✓ deleted ${batch.length} expired object(s)`
        )
      }
    }
  }

  const drift = orphaned.length + missing.length + unmapped.length
  console.log(
    `\n${APPLY ? "Applied" : "Found"}: ${drift} item(s) of drift.` +
      (APPLY ? "\n" : "\nRe-run with --apply to act on the findings.\n")
  )
}

run().catch((err) => {
  console.error("\nReconciliation failed:", err.message)
  process.exit(1)
})
