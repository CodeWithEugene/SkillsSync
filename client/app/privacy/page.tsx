import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "SkillsSync privacy policy: what data SkillsSync collects, which services process coursework, retention rules, and privacy commitments.",
  alternates: {
    canonical: "/privacy",
  },
}

const CONTACT_EMAIL = "hello@skillssync.xyz"

/**
 * Public privacy notice. Linked from the landing footer and from the newsletter
 * form at the point of collection.
 *
 * Everything stated here is drawn from what the application actually does — the
 * tables in server/database/, the processors in server/src/lib/, and the retention rules in
 * docs/coursework-retention-policy.md. It intentionally makes no commitments
 * that the code does not already implement.
 */
export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-background text-foreground px-5 sm:px-8 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-2xl space-y-10">
        <header className="space-y-3">
          <p className="editorial-eyebrow">Legal</p>
          <h1 className="display-serif text-4xl sm:text-5xl leading-[0.95] tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted-foreground">
            This notice describes what SkillSync collects, who processes it, how long
            it is kept, and how to have it removed. Questions can go to{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-foreground underline decoration-border hover:decoration-foreground underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
          <div className="editorial-rule" />
        </header>

        <section className="space-y-3">
          <h2 className="display-serif text-2xl tracking-tight">What We Collect</h2>
          <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
            <li>
              <strong className="text-foreground">Account details.</strong> Your email
              address, and a password if you do not sign in with Google. Authentication
              is handled by Supabase.
            </li>
            <li>
              <strong className="text-foreground">Your goals.</strong> The career goal,
              education level, programme, year of study, priorities and courses you enter
              during onboarding.
            </li>
            <li>
              <strong className="text-foreground">Documents you upload.</strong> The
              coursework, transcripts, project reports and similar files you choose to
              submit for analysis.
            </li>
            <li>
              <strong className="text-foreground">Skills extracted from them.</strong>{" "}
              Skill names, categories, confidence scores and short quoted excerpts from
              your documents, plus the readiness scores and skill gaps calculated from
              them.
            </li>
            <li>
              <strong className="text-foreground">Payment records.</strong> For each paid
              upload we store a payment reference, the amount and whether it succeeded.
              We never see or store your card details or M-PESA PIN.
            </li>
            <li>
              <strong className="text-foreground">A wallet address, only if you link
              one.</strong> Optional, and only used for the blockchain feature described
              below.
            </li>
            <li>
              <strong className="text-foreground">A newsletter email address, only if
              you subscribe.</strong> Nothing else is collected with it.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="display-serif text-2xl tracking-tight">
            Who Else Processes Your Data
          </h2>
          <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
            <li>
              <strong className="text-foreground">Supabase</strong> — hosts our database,
              file storage and login system.
            </li>
            <li>
              <strong className="text-foreground">Google (Gemini)</strong> — reads the
              documents you upload in order to extract skills from them. This is the one
              place a document leaves our own infrastructure, and it happens only when
              you upload a file for analysis.
            </li>
            <li>
              <strong className="text-foreground">Paystack</strong> — takes the M-PESA
              payment for each upload.
            </li>
            <li>
              <strong className="text-foreground">Vercel</strong> — hosts the site and
              provides page-view analytics, which are collected without cookies.
            </li>
            <li>
              <strong className="text-foreground">Our email provider (Brevo)</strong> — sends
              account emails such as sign-in notifications, and stores newsletter
              subscriber addresses so we can send the list you opted into.
            </li>
          </ul>
          <p className="text-sm text-muted-foreground">
            We do not sell your data. Newsletter addresses are stored in our database
            and with Brevo so we can send the emails you subscribed to.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display-serif text-2xl tracking-tight">
            Who Can See Your Profile
          </h2>
          <p className="text-sm text-muted-foreground">
            Your documents and skills are private by default. Uploaded files are kept in
            private storage and are never reachable by a public link. If you switch on
            profile sharing, a page showing your career goal, extracted skill names and
            readiness summary becomes viewable by anyone with the link — your uploaded
            files never are. You can switch sharing off again at any time from your
            profile.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display-serif text-2xl tracking-tight">
            The Blockchain Feature Is Permanent
          </h2>
          <p className="text-sm text-muted-foreground">
            If you choose to record your skills on Base, a one-way fingerprint (hash) of
            your skill list and your wallet address are written to a public blockchain.
            Your skills, documents and email are not. Because a blockchain cannot be
            edited, that record cannot be deleted by us or by you. This feature is
            entirely optional.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display-serif text-2xl tracking-tight">How Long We Keep It</h2>
          <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
            <li>
              <strong className="text-foreground">Uploaded files:</strong> up to 24 months
              from upload, then deleted.
            </li>
            <li>
              <strong className="text-foreground">Extracted skills and readiness
              history:</strong> kept until you delete them or your account.
            </li>
            <li>
              <strong className="text-foreground">Newsletter address:</strong> kept until
              you unsubscribe.
            </li>
          </ul>
          <p className="text-sm text-muted-foreground">
            Deleting a document removes the stored file immediately, along with the skills
            that were extracted from it.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="display-serif text-2xl tracking-tight">
            Removing Your Data
          </h2>
          <p className="text-sm text-muted-foreground">
            You can delete any uploaded document from Evidence, and turn off
            profile sharing from You. To unsubscribe from optional emails, use
            the unsubscribe link in any SkillsSync message, or open{" "}
            <Link href="/unsubscribe" className="text-foreground underline decoration-border hover:decoration-foreground underline-offset-4">
              Email Preferences
            </Link>
            . To have your account
            and its data deleted, email{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-foreground underline decoration-border hover:decoration-foreground underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            and we will action it. The blockchain record described above is the one
            exception that cannot be removed.
          </p>
        </section>

        <section id="cookies" className="space-y-3 scroll-mt-8">
          <h2 className="display-serif text-2xl tracking-tight">Cookies</h2>
          <p className="text-sm text-muted-foreground">
            SkillSync uses one cookie, and it is strictly necessary:
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-5">
            <li>
              <strong className="text-foreground">Session cookie</strong> (set by
              Supabase, named <code className="font-mono text-xs">sb-…-auth-token</code>)
              — keeps you signed in. Without it you would be logged out on every page
              load. It is removed when you sign out.
            </li>
          </ul>
          <p className="text-sm text-muted-foreground">
            We set no advertising or tracking cookies. Page-view analytics are collected
            without cookies. Your light/dark theme choice is saved in your browser&rsquo;s
            local storage, not in a cookie, and never leaves your device.
          </p>
        </section>

        <div className="editorial-rule" />

        <p className="text-sm">
          <Link
            href="/"
            className="text-foreground underline decoration-border hover:decoration-foreground underline-offset-4"
          >
            Back To Home
          </Link>
        </p>
      </div>
    </main>
  )
}
