import Link from "next/link"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import { LegalPage, type LegalSection } from "@/components/legal/legal-page"
import { CONTACT_EMAIL } from "@/components/landing/site-links"

export const metadata: Metadata = pageMetadata({
  title: "Cookie Policy",
  description:
    "SkillsSync uses one strictly necessary cookie and no advertising or tracking cookies. See everything the site stores in your browser and why.",
  path: "/cookies",
})

// Keep in sync with the code. The session cookie comes from server/src/lib/supabase, the theme key from
// app/layout.tsx and the roadmap key from components/roadmap/career-roadmap.tsx.
const STORAGE = [
  { name: "sb-…-auth-token", where: "Cookie", purpose: "Keeps you signed in. Set by Supabase, our login provider.", lasts: "Until you sign out or the session expires" },
  { name: "skillsync-theme", where: "Local storage", purpose: "Remembers whether you chose light, dark or system theme.", lasts: "Until you clear your browser data" },
  { name: "skillssync.roadmap-checks", where: "Local storage", purpose: "Remembers which roadmap steps you ticked off.", lasts: "Until you clear your browser data" },
]

const SECTIONS: LegalSection[] = [
  {
    id: "summary",
    title: "The Short Version",
    body: (
      <p>
        SkillsSync uses one cookie, and it is strictly necessary to keep you signed in. We set no advertising, tracking or
        social media cookies, so there is nothing to accept or reject. Page view analytics work without cookies.
      </p>
    ),
  },
  {
    id: "what-are-cookies",
    title: "What Cookies Are",
    body: (
      <p>
        Cookies are small text files a website saves in your browser. Local storage is a similar space in your browser that a
        site can use to remember settings. Neither can run code or read other files on your device.
      </p>
    ),
  },
  {
    id: "what-we-use",
    title: "What We Store in Your Browser",
    body: (
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-brand-blue/10 text-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Name</th>
              <th scope="col" className="px-4 py-3 font-semibold">Type</th>
              <th scope="col" className="px-4 py-3 font-semibold">Purpose</th>
              <th scope="col" className="px-4 py-3 font-semibold">How long</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border text-landing-muted">
            {STORAGE.map((s) => (
              <tr key={s.name}>
                <td className="px-4 py-3 font-mono text-xs text-foreground">{s.name}</td>
                <td className="px-4 py-3">{s.where}</td>
                <td className="px-4 py-3">{s.purpose}</td>
                <td className="px-4 py-3">{s.lasts}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    id: "analytics",
    title: "Analytics Without Cookies",
    body: (
      <p>
        Our host, Vercel, counts page views so we know which pages are used. It does this without cookies and without building a
        profile of you across other websites.
      </p>
    ),
  },
  {
    id: "third-party",
    title: "Other Websites",
    body: (
      <p>
        If you choose to sign in with Google or pay through Paystack, those services may set their own cookies on their own
        pages. Their cookie policies apply there.
      </p>
    ),
  },
  {
    id: "managing",
    title: "Managing Cookies",
    body: (
      <p>
        You can delete or block cookies in your browser settings. If you block the session cookie you will not be able to stay
        signed in, but the public pages will still work. Clearing your browser data also removes the theme and roadmap settings
        listed above.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to This Policy",
    body: (
      <p>
        If we ever add a cookie that is not strictly necessary, we will update this page first and ask for your consent before
        setting it.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact Us",
    body: (
      <p>
        Questions about cookies can go to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. For how we handle personal
        data in general, read our <Link href="/privacy">Privacy Policy</Link>.
      </p>
    ),
  },
]

export default function CookiePolicyPage() {
  return (
    <LegalPage
      path="/cookies"
      title="Cookie Policy"
      updated="1 December 2026"
      intro={<p>This policy lists everything SkillsSync stores in your browser and why.</p>}
      sections={SECTIONS}
    />
  )
}
