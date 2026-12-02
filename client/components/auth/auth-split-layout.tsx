import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

const PARTNERS = [
  { name: "JKUAT", src: "/logos/jkuat.png", w: 743, h: 201 },
  { name: "Strathmore", src: "/logos/strathmore.png", w: 474, h: 174 },
  { name: "University of Nairobi", src: "/logos/uon.png", w: 242, h: 294 },
  { name: "Moi University", src: "/logos/moi.png", w: 319, h: 312 },
  { name: "USIU-Africa", src: "/logos/usiu.png", w: 193, h: 140 },
]

type AuthSplitLayoutProps = {
  children: ReactNode
  headline: ReactNode
  quote: string
  quoteName: string
  quoteRole: string
  quoteImage: string
  proofLabel?: string
}

export function AuthSplitLayout({
  children,
  headline,
  quote,
  quoteName,
  quoteRole,
  quoteImage,
  proofLabel = "Trusted by graduates from",
}: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-screen w-full bg-background lg:h-svh lg:grid-cols-2 lg:overflow-hidden">
      <aside className="relative hidden overflow-hidden border-r border-black text-white lg:flex lg:h-full">
        <Image
          src="/images/auth/campus.jpeg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover object-[35%_center]"
        />
        <div aria-hidden className="absolute inset-0 bg-black/82" />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-20 size-[22rem] rounded-full border border-white/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-16 right-[18%] w-px bg-gradient-to-b from-transparent via-white/20 to-transparent"
        />

        <div className="relative z-10 flex h-full w-full flex-col justify-between px-12 py-14 xl:px-16">
          <div>
            <div className="flex items-center justify-between gap-4">
              <Link href="/" className="flex items-center">
                <Image
                  src="/logo.png"
                  alt="SkillSync"
                  width={595}
                  height={118}
                  priority
                  className="h-8 w-auto max-w-[180px] object-contain object-left sm:h-9"
                />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 transition-colors hover:text-white"
              >
                <ArrowLeft className="size-4" />
                Home
              </Link>
            </div>
            <h2 className="mt-5 max-w-xl text-balance text-[2.6rem] leading-[1.04] font-bold tracking-[-0.045em] normal-case text-white xl:text-5xl">
              {headline}
            </h2>
          </div>

          <figure className="max-w-lg">
            <span
              aria-hidden
              className="block text-7xl leading-none font-bold text-brand-blue"
            >
              “
            </span>
            <blockquote className="mt-2 font-sans text-lg not-italic leading-relaxed text-white/85">
              {quote}
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <Image
                src={quoteImage}
                alt=""
                width={44}
                height={44}
                className="size-11 rounded-full object-cover ring-2 ring-white/20"
              />
              <div>
                <p className="font-sans text-sm font-semibold text-white">{quoteName}</p>
                <p className="text-xs text-white/60">{quoteRole}</p>
              </div>
            </figcaption>
          </figure>

          <div>
            <div className="mb-5 flex items-center gap-4">
              <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
                {proofLabel}
              </p>
              <span className="h-px flex-1 bg-white/20" />
            </div>
            <ul className="flex items-center justify-between gap-3">
              {PARTNERS.map((p) => (
                <li key={p.name} className="flex h-8 min-w-0 flex-1 items-center justify-center">
                  <Image
                    src={p.src}
                    alt={p.name}
                    width={p.w}
                    height={p.h}
                    className="h-7 w-auto max-w-full object-contain brightness-0 invert opacity-80"
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <div className="relative flex min-h-screen flex-col px-6 py-6 sm:px-10 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-14 xl:px-20">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center lg:hidden">
            <Image
              src="/logo.png"
              alt="SkillSync"
              width={595}
              height={118}
              priority
              className="h-8 w-auto max-w-[180px] object-contain object-left sm:h-9"
            />
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-10">
          {children}
        </div>
      </div>
    </div>
  )
}
