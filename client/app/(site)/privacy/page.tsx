import Link from "next/link"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import { LegalPage, type LegalSection } from "@/components/legal/legal-page"
import { CONTACT_EMAIL } from "@/components/landing/site-links"

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What SkillsSync collects, why, who processes it, how long it is kept and how to have it removed under the Kenya Data Protection Act, 2019.",
  path: "/privacy",
})

// Every statement here must match what the app does. Sources are the tables in server/database/,
// the processors in server/src/lib/ and docs/coursework-retention-policy.md.
const Email = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>

const SECTIONS: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who We Are",
    body: (
      <>
        <p>
          SkillsSync Global (&ldquo;SkillsSync&rdquo;, &ldquo;we&rdquo; or &ldquo;us&rdquo;) runs the website at skillssync.xyz and the
          SkillsSync app. SkillsSync was built at JKUAT in Kenya and helps graduates turn their coursework into evidence of the
          skills employers want. We decide how and why your personal data is used, which makes us the data controller for it.
        </p>
        <p>
          This policy explains what we collect, why we collect it, who helps us process it, how long we keep it and the choices
          you have. It applies to everyone who visits the site, creates an account or subscribes to our newsletter.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What We Collect",
    body: (
      <>
        <p>We only collect what the service needs to work.</p>
        <ul>
          <li><strong>Account details.</strong> Your email address, and a password if you do not sign in with Google. Passwords are handled by our login provider and we never see them in plain text.</li>
          <li><strong>Your goals.</strong> The career goal, education level, programme, year of study, priorities and courses you enter during onboarding.</li>
          <li><strong>Documents you upload.</strong> The coursework, transcripts, project reports and similar files you choose to submit for analysis.</li>
          <li><strong>Skills extracted from them.</strong> Skill names, categories, confidence scores and short quoted excerpts from your documents, plus the readiness scores and skill gaps we calculate from them.</li>
          <li><strong>Payment records.</strong> For each paid upload we store a payment reference, the amount and whether it succeeded. We never see or store your card details or M-PESA PIN.</li>
          <li><strong>A wallet address, only if you link one.</strong> This is optional and only used for the blockchain feature described below.</li>
          <li><strong>A newsletter email address, only if you subscribe.</strong> Nothing else is collected with it.</li>
          <li><strong>Basic technical data.</strong> Our host records page views and standard request data such as browser type and approximate country, without cookies, so we can keep the site running and understand which pages are used.</li>
        </ul>
        <p>
          The SkillsSync USSD menu only shows information. It does not create an account or store your phone number.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How We Use Your Data",
    body: (
      <ul>
        <li>To create and secure your account and keep you signed in.</li>
        <li>To read your uploaded documents, extract the skills they show and compare them with the skills employers ask for in the career you chose.</li>
        <li>To show your skills, readiness score, skill gaps and learning suggestions in your dashboard.</li>
        <li>To take payment for uploads and confirm that each payment went through.</li>
        <li>To send account emails such as sign in notifications and password resets.</li>
        <li>To send the newsletter, only if you subscribed to it.</li>
        <li>To keep the service safe, fix problems and prevent abuse.</li>
      </ul>
    ),
  },
  {
    id: "lawful-basis",
    title: "Why We Are Allowed to Use It",
    body: (
      <>
        <p>We rely on these lawful grounds under the Kenya Data Protection Act, 2019 and similar laws.</p>
        <ul>
          <li><strong>Contract.</strong> We need your account details, goals, documents and payment records to provide the service you signed up for.</li>
          <li><strong>Consent.</strong> We send the newsletter, share your public profile and write to the blockchain only when you choose to. You can withdraw consent at any time.</li>
          <li><strong>Legitimate interests.</strong> We use basic technical data to keep the site secure and working well.</li>
          <li><strong>Legal obligation.</strong> We keep payment records where the law requires it.</li>
        </ul>
      </>
    ),
  },
  {
    id: "processors",
    title: "Who Else Processes Your Data",
    body: (
      <>
        <p>We use a small number of trusted providers. Each one only receives what it needs for its task.</p>
        <ul>
          <li><strong>Supabase</strong> hosts our database, file storage and login system.</li>
          <li><strong>Google (Gemini)</strong> reads the documents you upload in order to extract skills from them. This is the one place a document leaves our own infrastructure, and it only happens when you upload a file for analysis.</li>
          <li><strong>Paystack</strong> takes the M-PESA payment for each upload.</li>
          <li><strong>Vercel</strong> hosts the site and provides page view analytics, which are collected without cookies.</li>
          <li><strong>Brevo</strong> sends account emails and stores newsletter subscriber addresses so we can send the list you opted into.</li>
          <li><strong>Google sign in</strong>, if you choose it, confirms your identity and shares your name and email address with us.</li>
        </ul>
        <p>We do not sell your data, and we do not share it with advertisers.</p>
      </>
    ),
  },
  {
    id: "transfers",
    title: "Data Stored Outside Kenya",
    body: (
      <p>
        Some of our providers store or process data on servers outside Kenya, including in the European Union and the United
        States. When this happens we rely on the provider&rsquo;s data protection terms and safeguards that protect your data to a
        standard comparable to Kenyan law.
      </p>
    ),
  },
  {
    id: "profile-sharing",
    title: "Who Can See Your Profile",
    body: (
      <p>
        Your documents and skills are private by default. Uploaded files are kept in private storage and are never reachable by
        a public link. If you switch on profile sharing, a page showing your career goal, extracted skill names and readiness
        summary becomes visible to anyone with the link. Your uploaded files never are. You can switch sharing off again at any
        time from your profile.
      </p>
    ),
  },
  {
    id: "blockchain",
    title: "The Blockchain Record Is Permanent",
    body: (
      <p>
        If you choose to record your skills on the Base blockchain, a one way fingerprint (hash) of your skill list and your
        wallet address are written to a public blockchain. Your skills, documents and email are not. Because a blockchain cannot
        be edited, that record cannot be deleted by us or by you. This feature is entirely optional.
      </p>
    ),
  },
  {
    id: "retention",
    title: "How Long We Keep It",
    body: (
      <>
        <ul>
          <li><strong>Uploaded files.</strong> Up to 24 months from upload, then deleted.</li>
          <li><strong>Extracted skills and readiness history.</strong> Kept until you delete them or your account.</li>
          <li><strong>Payment records.</strong> Kept for as long as tax and accounting law requires.</li>
          <li><strong>Newsletter address.</strong> Kept until you unsubscribe.</li>
        </ul>
        <p>Deleting a document removes the stored file immediately, along with the skills extracted from it.</p>
      </>
    ),
  },
  {
    id: "security",
    title: "How We Protect It",
    body: (
      <p>
        Data travels over encrypted connections and is stored with providers that encrypt it at rest. Access to your records is
        limited to your own account by database rules, and uploaded files sit in private storage. No system is perfectly
        secure, so if we learn of a breach that affects you we will tell you and the regulator as the law requires.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your Rights",
    body: (
      <>
        <p>You have the right to</p>
        <ul>
          <li>be told how your data is used, which is what this policy does,</li>
          <li>get a copy of the personal data we hold about you,</li>
          <li>have wrong or incomplete data corrected,</li>
          <li>have your data deleted,</li>
          <li>object to or restrict how we use it, and</li>
          <li>withdraw any consent you gave.</li>
        </ul>
        <p>
          You can delete any uploaded document yourself from Evidence and turn off profile sharing from You. To unsubscribe from
          optional emails, use the link in any SkillsSync email or open <Link href="/unsubscribe">Email Preferences</Link>. For
          anything else, including deleting your whole account, email <Email />. We will reply within 30 days. The blockchain
          record described above is the one thing that cannot be removed.
        </p>
        <p>
          If you are unhappy with how we handled your data, you can complain to the Office of the Data Protection Commissioner in
          Kenya. We would like the chance to fix it first, so please contact us.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        SkillsSync is made for students and graduates. You must be at least 18 to create an account, or have the consent of a
        parent or guardian. If you believe a child has given us data without that consent, email <Email /> and we will delete it.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <p>
        We use one strictly necessary cookie to keep you signed in, and no advertising or tracking cookies. The full details are
        in our <Link href="/cookies">Cookie Policy</Link>.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to This Policy",
    body: (
      <p>
        We will update this policy when the service changes. The date at the top shows the latest version. If a change affects
        how we use data you already gave us, we will tell you by email or in the app before it takes effect.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact Us",
    body: (
      <p>
        Questions about this policy or your data can go to <Email />, or use our <Link href="/contact">contact page</Link>.
      </p>
    ),
  },
]

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      path="/privacy"
      title="Privacy Policy"
      updated="1 December 2026"
      intro={<p>This policy explains what SkillsSync collects, who processes it, how long it is kept and how to have it removed. It is written to be read, not skimmed past.</p>}
      sections={SECTIONS}
    />
  )
}
