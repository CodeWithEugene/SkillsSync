"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  RefreshCcw,
} from "lucide-react"
import { MatchRadialChart, MatchSplitChart } from "@/components/charts/plan-charts"
import { notify } from "@/lib/notify"

type MatchResult = {
  matchScore: number
  matchedSkills: string[]
  missingSkills: string[]
  verdict: string
}

export default function CompareClient() {
  const [jobDescription, setJobDescription] = useState("")
  const [result, setResult] = useState<MatchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAnalyse() {
    if (!jobDescription.trim() || jobDescription.trim().length < 20) {
      setError("Please paste a full job description (at least 20 characters).")
      return
    }
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription }),
      })
      const data = await res.json()
      if (!res.ok) {
        const msg = data.error ?? "Unable to analyse this job description. Please try again."
        setError(msg)
        notify.error("Match analysis failed", msg)
        return
      }
      setResult(data)
      notify.success("Match analysed", `${data.matchScore}/100 fit score.`)
    } catch {
      setError("Network error. Please try again.")
      notify.error("Network error", "We couldn't reach the match service.")
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setResult(null)
    setJobDescription("")
    setError(null)
  }

  return (
    <div className="space-y-6">
      {!result && (
        <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              The posting
            </p>
            <p className="text-sm text-muted-foreground">
              Paste requirements and responsibilities. A short title alone is not enough to score.
            </p>
          </div>
          <textarea
            className="min-h-52 w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40"
            placeholder="Paste the full job description here…"
            value={jobDescription}
            onChange={(e) => {
              setJobDescription(e.target.value)
              setError(null)
            }}
            disabled={loading}
          />
          {error && (
            <div className="flex items-center gap-2 text-destructive text-xs">
              <AlertCircle className="size-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <Button
            onClick={handleAnalyse}
            disabled={loading || !jobDescription.trim()}
            className="gap-2 w-full sm:w-auto"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Analysing…
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Analyse Match
              </>
            )}
          </Button>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Score + verdict */}
          <div className="grid gap-4 sm:grid-cols-2">
            <MatchRadialChart score={result.matchScore} />
            <MatchSplitChart matched={result.matchedSkills.length} missing={result.missingSkills.length} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI Verdict</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">{result.verdict}</p>
            </CardContent>
          </Card>

          {/* Matched + Missing side by side */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="bento-card bento-card-success">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-success" />
                  <CardTitle className="text-sm">Matched Skills</CardTitle>
                  <Badge variant="outline" className="ml-auto rounded-lg text-xs bg-success/10 text-success border-success/20">
                    {result.matchedSkills.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {result.matchedSkills.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No direct matches found.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {result.matchedSkills.map((s) => (
                      <Badge key={s} variant="outline" className="rounded-xl text-xs bg-success/5 text-success border-success/20">
                        {s}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bento-card bento-card-warning">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <XCircle className="size-5 text-destructive" />
                  <CardTitle className="text-sm">Missing Skills</CardTitle>
                  <Badge variant="outline" className="ml-auto rounded-lg text-xs bg-destructive/10 text-destructive border-destructive/20">
                    {result.missingSkills.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {result.missingSkills.length === 0 ? (
                  <p className="text-xs text-success">You have all key skills! 🎉</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {result.missingSkills.map((s) => (
                      <Badge key={s} variant="outline" className="rounded-xl text-xs bg-destructive/5 text-destructive border-destructive/20">
                        {s}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Button variant="outline" onClick={handleReset} className="rounded-2xl gap-2">
            <RefreshCcw className="size-4" />
            Try Another Job
          </Button>
        </div>
      )}
    </div>
  )
}
