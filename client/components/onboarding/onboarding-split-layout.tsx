"use client"

import { useState, type ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

const FALLBACK_IMAGE = "/images/auth/campus.jpeg"

type OnboardingSplitLayoutProps = {
  children: ReactNode
  imageSrc: string
  overlayKicker: string
  overlayHeadline: ReactNode
  overlayBody: string
}

export function OnboardingSplitLayout({
  children,
  imageSrc,
  overlayKicker,
  overlayHeadline,
  overlayBody,
}: OnboardingSplitLayoutProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const src = failedSrc === imageSrc ? FALLBACK_IMAGE : imageSrc

  return (
    <div className="grid min-h-screen w-full bg-background lg:h-svh lg:grid-cols-2 lg:overflow-hidden">
      <aside className="relative hidden overflow-hidden border-r border-black text-white lg:flex lg:h-full">
        <Image
          src={src}
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover object-center"
          onError={() => setFailedSrc(imageSrc)}
        />
        <div aria-hidden className="absolute inset-0 bg-black/82" />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-20 size-[22rem] rounded-full border border-white/10"
        />

        <div className="relative z-10 flex h-full w-full flex-col justify-between px-12 py-14 xl:px-16">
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

          <div className="max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
              {overlayKicker}
            </p>
            <h2 className="mt-4 text-balance text-[2.6rem] leading-[1.04] font-bold tracking-[-0.045em] normal-case text-white xl:text-5xl">
              {overlayHeadline}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-white/85">{overlayBody}</p>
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

        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center py-8">
          {children}
        </div>
      </div>
    </div>
  )
}
