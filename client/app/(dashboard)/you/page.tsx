import { requireAuth } from "@server/lib/supabase-auth"
import {
  getCareerGuidance,
  getCourses,
  getDocuments,
  getExtractedSkills,
  getUserGoal,
} from "@server/lib/db"
import { CareerGoalCard } from "@/components/profile/career-goal-card"
import { ShareProfileToggle } from "@/components/profile/share-profile-toggle"
import { SkillBlockchainPanel } from "@/components/skills/skill-blockchain-panel"
import { LogoutButton } from "@/components/auth/logout-button"
import { NewsletterForm } from "@/components/landing/newsletter-form"
import { ChipRow, StatGrid, uniqueSkillNames } from "@/components/dashboard/page-fill"
import { PageHeader } from "@/components/ui/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { redirect } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "You" }

function shortWallet(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}

export default async function YouPage() {
  const user = await requireAuth()
  const userGoal = await getUserGoal(user.id)
  if (!userGoal) redirect("/onboarding")

  const [skills, courses, documents, guidance] = await Promise.all([
    getExtractedSkills(user.id),
    getCourses(user.id),
    getDocuments(user.id),
    getCareerGuidance(user.id),
  ])

  const { names, total } = uniqueSkillNames(skills, 16)
  const wallet = userGoal.walletAddress

  return (
    <div className="space-y-8">
      <PageHeader
        title="You"
        description="Target career, what you share, and account details."
      />

      <StatGrid
        filled
        items={[
          { label: "Skills", value: String(skills.length), hint: skills.length ? `${total} unique` : "From Documents" },
          { label: "Files", value: String(documents.length), hint: "Private to you" },
          {
            label: "Score",
            value: guidance ? String(guidance.readinessScore) : "—",
            hint: guidance ? `Vs ${userGoal.socTitle ?? userGoal.careerGoal ?? "target"}` : "After first extract",
          },
          {
            label: "Profile",
            value: userGoal.isPublic ? "Public" : "Private",
            hint: wallet ? shortWallet(wallet) : "Wallet optional",
          },
        ]}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <CareerGoalCard
          initialSocCode={userGoal.socCode}
          initialSocTitle={userGoal.socTitle}
          initialCareerGoal={userGoal.careerGoal}
        />
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Education</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {userGoal.educationLevel && (
              <p>
                <span className="text-muted-foreground">Level · </span>
                {userGoal.educationLevel.replace("-", " ")}
              </p>
            )}
            {userGoal.currentStudy && (
              <p>
                <span className="text-muted-foreground">Programme · </span>
                {userGoal.currentStudy}
              </p>
            )}
            {userGoal.studyYear && (
              <p>
                <span className="text-muted-foreground">Year · </span>
                {userGoal.studyYear}
              </p>
            )}
            {userGoal.topPriority && (
              <p>
                <span className="text-muted-foreground">Priority · </span>
                {userGoal.topPriority.replace("-", " ")}
              </p>
            )}
            {!userGoal.educationLevel && !userGoal.currentStudy && !userGoal.studyYear && (
              <p className="text-muted-foreground">Not set during onboarding.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Skill Snapshot</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {skills.length > 0 ? (
            <>
              <ChipRow labels={names} />
              <Button asChild variant="outline" size="sm">
                <Link href="/skills">All Skills</Link>
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Skills appear after a file is read on Documents.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="break-all">{user.email}</p>
            <p className="text-muted-foreground">
              {user.email_confirmed_at ? "Email verified" : "Email not verified"} · member since{" "}
              {new Date(user.created_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
            <p className="text-muted-foreground">
              Wallet · {wallet ? shortWallet(wallet) : "not linked (optional, for Base)"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Share</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Public link for recruiters — skills and readiness only.
            </p>
            {skills.length > 0 ? (
              <ShareProfileToggle userId={user.id} initialIsPublic={userGoal.isPublic} />
            ) : (
              <p className="text-sm text-muted-foreground">Upload proof first to unlock sharing.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Newsletter</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Occasional notes — not a daily drip.</p>
          <NewsletterForm variant="account" source="you" defaultEmail={user.email ?? ""} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">On-Chain</CardTitle>
        </CardHeader>
        <CardContent>
          {skills.length > 0 ? (
            <SkillBlockchainPanel
              skills={skills}
              showTitle={false}
              withCard={false}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Optional. After skills are extracted you can hash the inventory to Base.
            </p>
          )}
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">
        {courses.length} course{courses.length === 1 ? "" : "s"} on{" "}
        <Link href="/roadmap" className="underline underline-offset-4">
          Plan
        </Link>
        .
      </p>

      <div className="md:hidden">
        <LogoutButton />
      </div>
    </div>
  )
}
