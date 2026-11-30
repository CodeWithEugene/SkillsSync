export function ReadinessScore({
  score,
  careerLabel,
  inverted = false,
}: {
  score: number
  careerLabel: string
  inverted?: boolean
}) {
  const radius = 22
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const verdict = score >= 75 ? "Strong Fit" : score >= 50 ? "On the Way" : "Early"

  return (
    <div className="flex items-center gap-3">
      <div className="relative size-14 shrink-0">
        <svg className="size-full -rotate-90" viewBox="0 0 56 56" aria-hidden>
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            className={inverted ? "text-white/25" : "text-muted"}
          />
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={
              inverted
                ? "text-white transition-[stroke-dashoffset] duration-700 ease-out"
                : "text-primary transition-[stroke-dashoffset] duration-700 ease-out"
            }
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={inverted ? "text-base font-semibold leading-none tabular-nums text-white" : "text-base font-semibold leading-none tabular-nums"}>{score}</span>
        </div>
      </div>
      <div className="min-w-0">
        <p className={inverted ? "text-sm font-medium text-white" : "text-sm font-medium"}>{verdict}</p>
        <p className={inverted ? "truncate text-xs text-white/75" : "truncate text-xs text-muted-foreground"}>
          Vs {careerLabel || "Your Target"}
        </p>
      </div>
    </div>
  )
}
