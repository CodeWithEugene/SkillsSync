export type SidebarSnapshot = {
  firstName: string
  target: string
  score: number | null
  documentCount: number
  skillCount: number
  processing: boolean
  firstGap: string | null
}

export type NextStep = {
  label: string
  detail: string
  href: string
}

export function nextStep(snap: SidebarSnapshot): NextStep {
  if (snap.documentCount === 0) {
    return {
      label: "Upload proof",
      detail: "Course notes, a certificate, or slides — 20 KES.",
      href: "/evidence?upload=1",
    }
  }
  if (snap.processing) {
    return {
      label: "Reading your file",
      detail: "Skills show on Roadmap when extraction finishes.",
      href: "/evidence",
    }
  }
  if (snap.skillCount === 0) {
    return {
      label: "Try another file",
      detail: "That document didn't yield skills we could quote.",
      href: "/evidence?upload=1",
    }
  }
  if (snap.score === null) {
    return {
      label: "Scoring you now",
      detail: `Matching extracted skills against ${snap.target}.`,
      href: "/dashboard",
    }
  }
  if (snap.firstGap) {
    return {
      label: "Close a gap",
      detail: snap.firstGap,
      href: "/roadmap",
    }
  }
  return {
    label: "Match a job",
    detail: "Paste a posting and see how your proof holds up.",
    href: "/jobs",
  }
}
