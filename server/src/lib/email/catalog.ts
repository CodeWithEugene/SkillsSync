import { appUrl, EMAIL_SITE } from "./brand"
import { renderEmailHtml, type EmailContent, type EmailFact } from "./layout"

export const EMAIL_KINDS = [
  "signup",
  "login",
  "onboarding",
  "payment",
  "upload",
  "analysis_complete",
  "analysis_failed",
  "readiness",
  "newsletter",
  "career_updated",
  "profile_public",
  "profile_private",
  "job_match",
  "course_added",
  "course_completed",
  "onchain_recorded",
  "wallet_linked",
  "document_deleted",
  "password_changed",
  "password_reset",
  "otp_code",
  "mail_preferences",
] as const

export type EmailKind = (typeof EMAIL_KINDS)[number]

export type EmailParams = {
  firstName?: string
  filename?: string
  skillsCount?: string | number
  career?: string
  score?: string | number
  profileUrl?: string
  courseName?: string
  txUrl?: string
  walletAddress?: string
  verdict?: string
  resetUrl?: string
  otpCode?: string
  actionUrl?: string
  unsubscribeUrl?: string
  location?: string
  device?: string
  browser?: string
}

type Spec = {
  templateName: string
  subject: string
  content: EmailContent
}

function n(value: string | number | undefined, fallback: string) {
  if (value === undefined || value === null || value === "") return fallback
  return String(value)
}

function shortWallet(addr: string) {
  const a = addr.trim()
  if (a.length < 12) return a
  return `${a.slice(0, 6)}…${a.slice(-4)}`
}

function signInFacts(params: EmailParams): EmailFact[] {
  const facts: EmailFact[] = []
  if (params.location) facts.push({ label: "Location", value: params.location })
  if (params.device) facts.push({ label: "Device", value: params.device })
  if (params.browser) facts.push({ label: "Browser", value: params.browser })
  return facts
}

export function emailSpec(kind: EmailKind, params: EmailParams = {}): Spec {
  const firstName = params.firstName?.trim() || "there"
  const app = appUrl()
  const career = n(params.career, "your target career")
  const filename = n(params.filename, "your document")
  const skillsCount = n(params.skillsCount, "your")
  const score = n(params.score, "—")
  const profileUrl = n(params.profileUrl, `${app}/you`)
  const courseName = n(params.courseName, "your course")
  const txUrl = n(params.txUrl, `${app}/you`)
  const wallet = params.walletAddress ? shortWallet(params.walletAddress) : "your wallet"
  const verdict = n(params.verdict, "").slice(0, 400)
  const resetUrl = n(params.resetUrl, `${app}/auth/reset-password`)
  const otpCode = n(params.otpCode, "").replace(/\s+/g, "")
  const actionUrl = n(params.actionUrl, `${app}/auth/login`)
  const skillWord = skillsCount === "1" ? "skill" : "skills"

  const specs: Record<EmailKind, Spec> = {
    signup: {
      templateName: "SkillsSync — Welcome",
      subject: "Welcome to SkillsSync",
      content: {
        firstName,
        title: "Your Account Is Ready",
        body: "Welcome to SkillsSync. Pick the job you want, then upload one piece of coursework — a marked assignment, transcript, certificate, or project write-up. We extract the skills from that file and score them against the job, so you can see what proof you already have and what to close next.",
        ctaLabel: "Set Your Career",
        ctaUrl: `${app}/onboarding`,
      },
    },
    login: {
      templateName: "SkillsSync — Sign in",
      subject: "New Sign-In to SkillsSync",
      content: {
        firstName,
        title: "New Sign-In",
        body: "Someone just signed in to your SkillsSync account. If that was you, no action is needed. If it was not you, change your password from You immediately, and write to hello@skillssync.xyz if you need the account locked.",
        facts: signInFacts(params),
        ctaLabel: "Open Home",
        ctaUrl: `${app}/dashboard`,
      },
    },
    onboarding: {
      templateName: "SkillsSync — Target set",
      subject: `Your Target Career Is Set: ${career}`,
      content: {
        firstName,
        title: "Your Target Career Is Set",
        body: `You are now tracking toward ${career}. Every score on Overview is against this job — not a generic average. Upload one piece of proof (notes, a certificate, slides — 20 KES via M-PESA) and we will extract the skills, then show the gaps to close.`,
        ctaLabel: "Upload Coursework",
        ctaUrl: `${app}/dashboard`,
      },
    },
    payment: {
      templateName: "SkillsSync — Payment received",
      subject: "Payment Received — Upload Is Unlocked",
      content: {
        firstName,
        title: "Payment Received",
        body: "We received 20 KES via M-PESA. Your upload credit is ready. Send one file — notes, a marked assignment, transcript, certificate (a photo is fine), or slides. We read the pages and quote the skills; we do not take a CV you typed yourself.",
        ctaLabel: "Upload Coursework",
        ctaUrl: `${app}/evidence?upload=1`,
      },
    },
    upload: {
      templateName: "SkillsSync — Upload received",
      subject: "We're Reading Your Coursework",
      content: {
        firstName,
        title: "We're Reading Your Document",
        body: `We received ${filename} and stored it in your private bucket. Extraction usually takes under a minute. We will email you when the skills are in — or if the file could not be read, so you can try another.`,
        ctaLabel: "See Evidence",
        ctaUrl: `${app}/evidence`,
      },
    },
    analysis_complete: {
      templateName: "SkillsSync — Skills extracted",
      subject: "Your Skills Are In",
      content: {
        firstName,
        title: "Your Skills Are In",
        body: `We pulled ${skillsCount} ${skillWord} from ${filename}. Each one is quoted from the file. Home will score this inventory against your target career and list the gaps to close. Open Evidence any time to see the full list.`,
        ctaLabel: "See Your Score",
        ctaUrl: `${app}/dashboard`,
      },
    },
    analysis_failed: {
      templateName: "SkillsSync — Couldn't Read Document",
      subject: "We Couldn't Read That Document",
      content: {
        firstName,
        title: "We Couldn't Read That File",
        body: `We could not extract skills from ${filename}. That usually means a scan with no selectable text, an image-only PDF, or a file that is almost empty. Try a clearer PDF or DOCX — notes, a transcript, or a marked assignment work best. Your 20 KES credit is used for this attempt; a new upload needs a new payment.`,
        ctaLabel: "Upload Another Document",
        ctaUrl: `${app}/evidence?upload=1`,
      },
    },
    readiness: {
      templateName: "SkillsSync — Readiness score",
      subject: `Your Score vs ${career}: ${score}/100`,
      content: {
        firstName,
        title: `You Scored ${score} out of 100`,
        body: `That number is your readiness against the O*NET profile for ${career}, built only from skills extracted from your documents. Home lists the gaps to close next — upload more proof, or add a course that covers a missing skill.`,
        ctaLabel: "See Next Moves",
        ctaUrl: `${app}/dashboard`,
      },
    },
    newsletter: {
      templateName: "SkillsSync — Newsletter",
      subject: "You're on the SkillsSync List",
      content: {
        firstName,
        title: "You're on the List",
        body: "You will get occasional notes on proving what you have learned — not a daily drip. We write when there is something worth reading. You can leave the list any time from the unsubscribe link below, or by writing to hello@skillssync.xyz.",
        ctaLabel: "Visit SkillsSync",
        ctaUrl: EMAIL_SITE,
      },
    },
    career_updated: {
      templateName: "SkillsSync — Career updated",
      subject: `Now Scoring Against ${career}`,
      content: {
        firstName,
        title: "Your Career Target Changed",
        body: `We will now score your evidence against ${career}. The number on Home is always versus this job. Existing skills stay on Evidence; only the benchmark changed. Open Home to see the new score and the gaps that come with it.`,
        ctaLabel: "Open Home",
        ctaUrl: `${app}/dashboard`,
      },
    },
    profile_public: {
      templateName: "SkillsSync — Profile is public",
      subject: "Your SkillsSync Profile Is Public",
      content: {
        firstName,
        title: "Your Profile Is Public",
        body: "Recruiters with the link can see your skills and readiness score — not your documents, email, or wallet. You can turn sharing off any time from You. Your public link is below.",
        detail: profileUrl,
        ctaLabel: "View Public Profile",
        ctaUrl: profileUrl,
      },
    },
    profile_private: {
      templateName: "SkillsSync — Profile is private",
      subject: "Your SkillsSync Profile Is Private Again",
      content: {
        firstName,
        title: "Your Profile Is Private",
        body: "Your public profile is no longer visible. Anyone with the old link will see nothing. Skills and documents on your account are unchanged. You can publish again from You once you have evidence.",
        ctaLabel: "Open Your Profile",
        ctaUrl: `${app}/you`,
      },
    },
    job_match: {
      templateName: "SkillsSync — Job match",
      subject: `Job Match: ${score}/100`,
      content: {
        firstName,
        title: `You Scored ${score} out of 100`,
        body: verdict
          ? `${verdict} This score is against the posting you pasted, using skills already extracted from your coursework — not a CV you typed. Open Jobs to see what matched and what is still missing.`
          : "We scored that posting against the skills in your evidence — not a CV you typed. Open Jobs to see what matched and what is still missing, then upload proof or close a gap on Home.",
        ctaLabel: "See the Match",
        ctaUrl: `${app}/jobs`,
      },
    },
    course_added: {
      templateName: "SkillsSync — Course added",
      subject: `${courseName} Is on Your Plan`,
      content: {
        firstName,
        title: "Course Added to Your Plan",
        body: `${courseName} is on your learning plan, tied to a skill gap. Finishing the course does not move your score by itself — upload a certificate, assignment, or notes afterwards so we can extract the skills.`,
        ctaLabel: "Upload Proof",
        ctaUrl: `${app}/evidence?upload=1`,
      },
    },
    course_completed: {
      templateName: "SkillsSync — Course completed",
      subject: `You Marked ${courseName} Complete`,
      content: {
        firstName,
        title: "Course Marked Complete",
        body: `You marked ${courseName} as completed. Upload a certificate, assignment, or notes next so we can extract the skills and fold them into your Home score. The plan on You will keep showing this course as done.`,
        ctaLabel: "Upload Proof",
        ctaUrl: `${app}/evidence?upload=1`,
      },
    },
    onchain_recorded: {
      templateName: "SkillsSync — Recorded on Base",
      subject: "Your Skills Are on Base",
      content: {
        firstName,
        title: "Recorded on Base",
        body: "A hash of your skill inventory is attested on Base. Anyone can verify the transaction; your documents and email stay private. This is optional and does not change your Home score. The transaction link is below.",
        detail: txUrl,
        ctaLabel: "View Transaction",
        ctaUrl: txUrl,
      },
    },
    wallet_linked: {
      templateName: "SkillsSync — Wallet linked",
      subject: "A Wallet Was Linked to SkillsSync",
      content: {
        firstName,
        title: "Wallet Linked",
        body: `This address is now tied to your SkillsSync account: ${wallet}. You need it only if you record a skill hash on Base. If that was not you, unlink it from You and write to hello@skillssync.xyz.`,
        ctaLabel: "Open Your Profile",
        ctaUrl: `${app}/you`,
      },
    },
    document_deleted: {
      templateName: "SkillsSync — Document deleted",
      subject: "A Document Was Deleted from SkillsSync",
      content: {
        firstName,
        title: "Document Deleted",
        body: `We deleted ${filename} and the file in storage. Skills that were extracted only from that document are gone with it. Your Home score will refresh against whatever evidence remains. This cannot be undone.`,
        ctaLabel: "See Evidence",
        ctaUrl: `${app}/evidence`,
      },
    },
    password_changed: {
      templateName: "SkillsSync — Password changed",
      subject: "Your SkillsSync Password Was Changed",
      content: {
        firstName,
        title: "Your Password Was Changed",
        body: "Your SkillsSync password was just updated. If that was you, no further action is needed. If it was not you, reset the password from the sign-in page now and email hello@skillssync.xyz so we can help lock the account.",
        ctaLabel: "Sign In",
        ctaUrl: `${app}/auth/login`,
      },
    },
    password_reset: {
      templateName: "SkillsSync — Reset password",
      subject: "Reset Your SkillsSync Password",
      content: {
        firstName,
        title: "Reset Your Password",
        body: "We received a request to reset your SkillsSync password. The button below is valid for 60 minutes and can be used once. If you did not ask for this, you can ignore this email — your current password will keep working.",
        ctaLabel: "Reset Password",
        ctaUrl: resetUrl,
      },
    },
    otp_code: {
      templateName: "SkillsSync — Sign-in code",
      subject: "Your SkillsSync Sign-In Code",
      content: {
        firstName,
        title: "Your Sign-In Code",
        body: "Enter the code below on the SkillsSync sign-in page. It works once and expires in 60 minutes. You can also tap the button to open the app with this sign-in already started. If you did not ask for this, ignore this email.",
        code: otpCode || undefined,
        ctaLabel: "Sign In to SkillsSync",
        ctaUrl: actionUrl,
      },
    },
    mail_preferences: {
      templateName: "SkillsSync — Email preferences",
      subject: "Manage Your SkillsSync Mail",
      content: {
        firstName,
        title: "Manage Your SkillsSync Mail",
        body: "Use the button below to stop optional SkillsSync mail, or turn it back on. Opening the page does not change anything until you confirm. Sign-in codes, password mail, and payment receipts still send.",
        ctaLabel: "Manage Email Preferences",
        ctaUrl: actionUrl,
      },
    },
  }

  return specs[kind]
}

export function brevoTemplateHtml() {
  return renderEmailHtml(
    {
      firstName: "{{params.firstName}}",
      title: "{{params.title}}",
      body: "{{params.body}}",
      detail: "{{params.detail}}",
      code: "{{params.code}}",
      ctaLabel: "{{params.ctaLabel}}",
      ctaUrl: "{{params.ctaUrl}}",
      unsubscribeUrl: "{{params.unsubscribeUrl}}",
    },
    false,
  )
}

export function resolvedHtml(kind: EmailKind, params: EmailParams) {
  const spec = emailSpec(kind, params)
  return renderEmailHtml(
    { ...spec.content, unsubscribeUrl: params.unsubscribeUrl },
    true,
  )
}
