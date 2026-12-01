import Link from "next/link"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import { LegalPage, type LegalSection } from "@/components/legal/legal-page"
import { CONTACT_EMAIL, REPO_URL } from "@/components/landing/site-links"

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description:
    "The terms for using SkillsSync, covering accounts, acceptable use, payments, public profiles, career information and your rights.",
  path: "/terms",
})

const Email = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>

const SECTIONS: LegalSection[] = [
  {
    id: "agreement",
    title: "Agreeing to These Terms",
    body: (
      <>
        <p>
          These terms are an agreement between you and SkillsSync Global (&ldquo;SkillsSync&rdquo;, &ldquo;we&rdquo; or &ldquo;us&rdquo;). They apply
          whenever you visit skillssync.xyz, create an account or use any part of the SkillsSync service.
        </p>
        <p>
          By using SkillsSync you agree to these terms and to our <Link href="/privacy">Privacy Policy</Link>. If you do not
          agree, please do not use the service.
        </p>
      </>
    ),
  },
  {
    id: "eligibility",
    title: "Who Can Use SkillsSync",
    body: (
      <p>
        You must be at least 18 to create an account, or have the consent of a parent or guardian who agrees to these terms on
        your behalf. You must give accurate information and use the service only for yourself.
      </p>
    ),
  },
  {
    id: "account",
    title: "Your Account",
    body: (
      <ul>
        <li>Keep your password private and do not share your account with anyone.</li>
        <li>You are responsible for what happens under your account.</li>
        <li>Tell us at <Email /> straight away if you think someone else has used it.</li>
        <li>You can stop using SkillsSync at any time and ask us to delete your account.</li>
      </ul>
    ),
  },
  {
    id: "the-service",
    title: "What SkillsSync Does",
    body: (
      <>
        <p>
          SkillsSync reads the coursework and documents you upload, uses AI to list the skills they show, and compares them with
          the skills employers ask for in the career you choose. It then suggests what to learn next.
        </p>
        <p>
          Results are guidance, not a qualification. AI can miss a skill or name one that is not really there, and job markets
          change. SkillsSync does not guarantee a job, an interview, a grade or any other outcome. Check important results
          yourself before you rely on them, for example before you put a skill on your CV.
        </p>
        <p>
          We may change, add or remove features as the product grows. If we stop offering a paid feature you have already paid
          for, we will make it right.
        </p>
      </>
    ),
  },
  {
    id: "your-content",
    title: "Your Uploads",
    body: (
      <>
        <p>
          You keep full ownership of everything you upload. You give us permission to store, copy and process your uploads only
          as needed to run SkillsSync for you, which includes sending them to our AI provider for skill extraction. This
          permission ends when you delete the file or your account, except for copies we must keep by law.
        </p>
        <p>Only upload work that you created or have the right to share. Do not upload</p>
        <ul>
          <li>other people&rsquo;s personal data without their permission,</li>
          <li>material that breaks copyright or a confidentiality agreement, or</li>
          <li>anything illegal, harmful or malicious, including viruses.</li>
        </ul>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Acceptable Use",
    body: (
      <>
        <p>When using SkillsSync you agree not to</p>
        <ul>
          <li>break the law or help anyone else break it,</li>
          <li>try to get into accounts, data or systems that are not yours,</li>
          <li>overload, disrupt or reverse engineer the service, or scrape it with automated tools,</li>
          <li>pretend to be someone else or misrepresent your skills on a public profile, or</li>
          <li>use SkillsSync to send spam or harass anyone.</li>
        </ul>
        <p>Security researchers acting in good faith are welcome. Please follow the security policy in our <a href={`${REPO_URL}/security`} target="_blank" rel="noopener noreferrer">repository</a>.</p>
      </>
    ),
  },
  {
    id: "payments",
    title: "Payments",
    body: (
      <>
        <p>
          Some uploads need a small fee, paid by M-PESA through Paystack. The price is shown before you pay and you only pay when
          you confirm on your phone. Paystack processes the payment and we never see your M-PESA PIN.
        </p>
        <p>
          If you are charged but your upload does not go through, or you are charged twice, email <Email /> with your payment
          reference and we will refund you or restore the upload. Your rights under Kenyan consumer law are not affected by
          these terms.
        </p>
      </>
    ),
  },
  {
    id: "public-profiles",
    title: "Public Profiles and the Blockchain",
    body: (
      <>
        <p>
          You can choose to share a public profile page. Anyone with the link can then see your career goal, skill names and
          readiness summary. You can turn sharing off at any time.
        </p>
        <p>
          You can also choose to record a fingerprint of your skill list on the Base blockchain. That record is public and
          permanent and cannot be deleted by you or by us. Only use this feature if you are comfortable with that.
        </p>
      </>
    ),
  },
  {
    id: "career-data",
    title: "Career Information",
    body: (
      <>
        <p>
          Career paths, skill lists and demand notes on SkillsSync are general information to help you plan. They are not
          financial, legal or career advice tailored to you.
        </p>
        <p>
          This site incorporates information from O*NET Web Services by the U.S. Department of Labor, Employment and Training
          Administration (USDOL/ETA). O*NET&reg; is a trademark of USDOL/ETA.
        </p>
      </>
    ),
  },
  {
    id: "ip",
    title: "Our Code, Name and Brand",
    body: (
      <p>
        The SkillsSync source code is open source and published on <a href={REPO_URL} target="_blank" rel="noopener noreferrer">GitHub</a> under
        the MIT License, which sets out how you may reuse it. The SkillsSync name, logo and site content are ours and are not
        covered by that licence. Please do not use them in a way that suggests we endorse you or your product.
      </p>
    ),
  },
  {
    id: "third-parties",
    title: "Other Services",
    body: (
      <p>
        SkillsSync links to and relies on services run by others, such as Google sign in, Paystack and learning resources on other
        websites. Their own terms apply when you use them, and we are not responsible for their content or how they work.
      </p>
    ),
  },
  {
    id: "termination",
    title: "Suspending or Closing Accounts",
    body: (
      <p>
        We may suspend or close an account that breaks these terms or puts other users or the service at risk. Where it is safe to
        do so we will tell you why and give you a chance to respond. You can close your account at any time by emailing <Email />.
      </p>
    ),
  },
  {
    id: "disclaimers",
    title: "Disclaimers",
    body: (
      <p>
        We work hard to keep SkillsSync accurate and available, but we provide it &ldquo;as is&rdquo;. We cannot promise it will
        always be available, free of errors or right for your particular purpose. Keep your own copies of anything important you
        upload.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limits on Our Liability",
    body: (
      <p>
        As far as the law allows, SkillsSync is not liable for indirect losses such as lost opportunities, lost income or lost
        data, and our total liability to you is limited to the amount you paid us in the 12 months before the claim. Nothing in
        these terms limits liability that cannot be limited by law, such as for fraud.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to These Terms",
    body: (
      <p>
        We may update these terms as the service changes. The date at the top shows the latest version. If a change is
        significant we will tell you by email or in the app before it takes effect. If you keep using SkillsSync after that, the
        new terms apply.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing Law",
    body: (
      <p>
        These terms are governed by the laws of Kenya. If a dispute comes up, please contact us first so we can try to solve it
        together. If we cannot, the courts of Kenya will decide it.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact Us",
    body: (
      <p>
        Questions about these terms can go to <Email />, or use our <Link href="/contact">contact page</Link>.
      </p>
    ),
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      path="/terms"
      title="Terms of Use"
      updated="1 December 2026"
      intro={<p>These terms explain what you can expect from SkillsSync and what we expect from you. Please read them before you create an account.</p>}
      sections={SECTIONS}
    />
  )
}
