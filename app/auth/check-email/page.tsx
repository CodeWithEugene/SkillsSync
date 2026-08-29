import { Mail } from "lucide-react"
import Link from "next/link"
import { AuthSplitLayout } from "@/components/auth/auth-split-layout"

export default function CheckEmailPage() {
  return (
    <AuthSplitLayout
      headline="Confirm Your Inbox Before You Sign In."
      quote="It stopped me guessing. Instead of an opinion, I got my own work measured against what the job actually requires. The evidence it quoted from my projects is what I took into the interview room."
      quoteName="Brian Kiptoo"
      quoteRole="Computer Science finalist, JKUAT"
      quoteImage="/images/avatars/student-2.jpeg"
    >
      <div className="mb-8 space-y-4">
        <div className="inline-flex size-14 items-center justify-center rounded-full border border-border bg-card">
          <Mail className="size-6 text-primary" />
        </div>
        <h1 className="display-serif text-4xl leading-[1.05] tracking-tight sm:text-[2.75rem]">
          Check Your Email
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          We sent a confirmation link. Click it to activate your account, then sign in.
        </p>
      </div>
      <Link
        href="/auth/login"
        className="text-sm text-foreground underline decoration-border hover:decoration-primary underline-offset-4"
      >
        Back To Sign In
      </Link>
    </AuthSplitLayout>
  )
}
