#!/usr/bin/env node
/**
 * Integration test for the coursework storage lifecycle against a real,
 * private bucket. Follows the project's existing script convention (plain .mjs,
 * run on demand) rather than introducing a test framework.
 *
 *   node server/scripts/test-storage-lifecycle.mjs
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. Creates a
 * throwaway user, exercises upload → analysis-read → delete, asserts that the
 * object is never anonymously reachable, then cleans up after itself.
 *
 * Exits non-zero on the first failed assertion.
 */
import { createClient } from "@supabase/supabase-js"
import { readFileSync, existsSync } from "fs"
import { fileURLToPath } from "url"
import { dirname, join } from "path"

const __dirname = dirname(fileURLToPath(import.meta.url))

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
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.")
  process.exit(1)
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

let passed = 0
const failures = []

function check(name, condition, detail = "") {
  if (condition) {
    passed++
    console.log(`  ✓ ${name}`)
  } else {
    failures.push(name)
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`)
  }
}

const TEST_EMAIL = `storage-lifecycle-${Date.now()}@skillssync.test`
const TEST_PASSWORD = `Test!${Date.now()}aA1`
const FILE_BODY = "Built a Python data pipeline and led a team of four.\n"

async function run() {
  let userId = null
  let storagePath = null
  let documentId = null

  try {
    // ── Setup: throwaway confirmed user ─────────────────────────────────────
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
      email_confirm: true,
    })
    if (createError || !created?.user) {
      throw new Error(`Could not create test user: ${createError?.message}`)
    }
    userId = created.user.id
    console.log(`\nTest user: ${TEST_EMAIL}\n`)

    // A client authenticated *as that user*, so storage RLS applies exactly as
    // it does for a real request.
    const asUser = createClient(url, anonKey || serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    const { error: signInError } = await asUser.auth.signInWithPassword({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    })
    if (signInError) throw new Error(`Could not sign in as test user: ${signInError.message}`)

    // ── 1. Bucket is private ────────────────────────────────────────────────
    console.log("Bucket configuration")
    const { data: bucket, error: bucketError } = await admin.storage.getBucket(BUCKET)
    check("bucket exists", !bucketError && !!bucket, bucketError?.message)
    check("bucket is private", bucket?.public === false, `public=${bucket?.public}`)

    // ── 2. Upload ───────────────────────────────────────────────────────────
    console.log("\nUpload")
    storagePath = `${userId}/${Date.now()}.txt`
    const { error: uploadError } = await asUser.storage
      .from(BUCKET)
      .upload(storagePath, new Blob([FILE_BODY], { type: "text/plain" }))
    check("owner can upload into own folder", !uploadError, uploadError?.message)

    const { error: foreignUploadError } = await asUser.storage
      .from(BUCKET)
      .upload(`00000000-0000-0000-0000-000000000000/intruder.txt`, new Blob(["x"]))
    check("cannot upload into another user's folder", !!foreignUploadError)

    const { data: docRow, error: insertError } = await admin
      .from("documents")
      .insert({
        user_id: userId,
        filename: "lifecycle-test.txt",
        storage_path: storagePath,
        status: "PROCESSING",
      })
      .select()
      .single()
    check("document row stores the object key", !insertError && !!docRow, insertError?.message)
    check(
      "stored value is a key, not a URL",
      !!docRow && docRow.storage_path === storagePath && !String(docRow.storage_path).includes("://"),
    )
    documentId = docRow?.id ?? null

    // ── 3. Anonymous access is refused ──────────────────────────────────────
    console.log("\nAnonymous access")
    const publicUrl = `${url}/storage/v1/object/public/${BUCKET}/${storagePath}`
    const publicRes = await fetch(publicUrl)
    check(
      "public object URL is not downloadable",
      !publicRes.ok,
      `got HTTP ${publicRes.status}`,
    )

    const plainRes = await fetch(`${url}/storage/v1/object/${BUCKET}/${storagePath}`)
    check("unauthenticated object URL is refused", !plainRes.ok, `got HTTP ${plainRes.status}`)

    if (anonKey) {
      const anonClient = createClient(url, anonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
      const { data: anonData, error: anonError } = await anonClient.storage
        .from(BUCKET)
        .download(storagePath)
      check("anon key cannot download the object", !!anonError || !anonData, "download succeeded")
    }

    // ── 4. Analysis read path ───────────────────────────────────────────────
    console.log("\nAnalysis read path")
    const { data: downloaded, error: downloadError } = await asUser.storage
      .from(BUCKET)
      .download(storagePath)
    check("owner can download server-side", !downloadError && !!downloaded, downloadError?.message)
    if (downloaded) {
      const text = await downloaded.text()
      check("downloaded content matches what was uploaded", text === FILE_BODY)
    }

    const { data: signed, error: signError } = await asUser.storage
      .from(BUCKET)
      .createSignedUrl(storagePath, 60)
    check("owner can mint a signed URL", !signError && !!signed?.signedUrl, signError?.message)
    if (signed?.signedUrl) {
      const signedRes = await fetch(signed.signedUrl)
      check("signed URL downloads successfully", signedRes.ok, `HTTP ${signedRes.status}`)
    }

    // ── 5. Delete removes row AND object ────────────────────────────────────
    console.log("\nDelete")
    const { data: deletedRows, error: deleteRowError } = await asUser
      .from("documents")
      .delete()
      .eq("id", documentId)
      .eq("user_id", userId)
      .select("id, storage_path")
    check(
      "delete reports the affected row",
      !deleteRowError && deletedRows?.length === 1,
      deleteRowError?.message,
    )

    const { error: removeError } = await asUser.storage.from(BUCKET).remove([storagePath])
    check("owner can remove own object", !removeError, removeError?.message)

    const { data: afterDelete } = await admin.storage
      .from(BUCKET)
      .list(userId, { limit: 100 })
    const stillThere = (afterDelete ?? []).some((f) => `${userId}/${f.name}` === storagePath)
    check("object is gone from the bucket", !stillThere)
    storagePath = stillThere ? storagePath : null

    const { data: rowAfter } = await admin
      .from("documents")
      .select("id")
      .eq("id", documentId)
      .maybeSingle()
    check("document row is gone", !rowAfter)
    documentId = rowAfter ? documentId : null

    // ── 6. Retry queue is usable ────────────────────────────────────────────
    console.log("\nRetry queue")
    const queuedPath = `${userId}/queued-${Date.now()}.txt`
    const { data: task, error: queueError } = await admin
      .from("storage_cleanup_tasks")
      .insert({
        user_id: userId,
        bucket: BUCKET,
        storage_path: queuedPath,
        last_error: "integration test",
      })
      .select()
      .single()
    check("cleanup task can be recorded", !queueError && !!task, queueError?.message)
    check("cleanup task starts pending", task?.status === "pending")
    if (task) {
      await admin.from("storage_cleanup_tasks").delete().eq("id", task.id)
    }
  } finally {
    // ── Teardown ────────────────────────────────────────────────────────────
    if (storagePath) await admin.storage.from(BUCKET).remove([storagePath]).catch(() => {})
    if (documentId) await admin.from("documents").delete().eq("id", documentId)
    if (userId) {
      await admin.from("storage_cleanup_tasks").delete().eq("user_id", userId)
      await admin.auth.admin.deleteUser(userId).catch(() => {})
    }
  }

  console.log(`\n${passed} passed, ${failures.length} failed`)
  if (failures.length > 0) {
    console.log("\nFailed:")
    for (const f of failures) console.log(`  - ${f}`)
    process.exit(1)
  }
  console.log("Storage lifecycle OK.\n")
}

run().catch((err) => {
  console.error("\nTest run failed:", err.message)
  process.exit(1)
})
