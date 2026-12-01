export type SiteLink = { label: string; href: string; desc?: string }

// Home page sections, shared by the navbar's Home menu and the footer.
export const HOME_SECTIONS: SiteLink[] = [
  { label: "How It Works", href: "/#roadmap-preview", desc: "A skill at a time" },
  { label: "Benefits", href: "/#career-benefits", desc: "Make study time count" },
  { label: "Careers", href: "/#outcomes", desc: "Skills employers want" },
  { label: "Testimonials", href: "/#testimonials", desc: "What learners say" },
  { label: "FAQ", href: "/#faq", desc: "Common questions" },
]

// About page sections, shared by the navbar's About menu and the about page anchors.
export const ABOUT_SECTIONS: SiteLink[] = [
  { label: "Our Story", href: "/about#our-story", desc: "How SkillsSync came about" },
  { label: "What We Do", href: "/about#what-we-do", desc: "From where you are to the role you want" },
  { label: "Who It Is For", href: "/about#who-its-for", desc: "Students, professionals and career changers" },
]

export const LEGAL_LINKS: SiteLink[] = [
  { label: "Privacy Policy", href: "/privacy", desc: "What we collect and why" },
  { label: "Terms of Use", href: "/terms", desc: "The rules for using SkillsSync" },
  { label: "Cookie Policy", href: "/cookies", desc: "What we store in your browser" },
  { label: "Email Preferences", href: "/unsubscribe", desc: "Manage newsletter emails" },
]

export const CONTACT_EMAIL = "hello@skillssync.xyz"
export const REPO_URL = "https://github.com/CodeWithEugene/SkillsSync"
