// Shared by the contact API and the contact form. Keep this module free of server-only imports.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const CONTACT_TOPICS = ["General question", "Account support", "Universities and partners", "Bug or idea"] as const
const LIMITS = { name: 100, email: 254, message: 5000 }

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

export type ContactBody = { name?: unknown; email?: unknown; topic?: unknown; message?: unknown; website?: unknown }

export type ContactInput = { name: string; email: string; topic: string; message: string }

/** Returns the cleaned input, or an error message for the visitor. */
export function validateContact(body: ContactBody): ContactInput | string {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "")
  const name = str(body.name)
  const email = str(body.email).toLowerCase()
  const topic = str(body.topic)
  const message = str(body.message)

  if (!name) return "Please enter your name."
  if (name.length > LIMITS.name) return "That name is too long."
  if (!email || email.length > LIMITS.email || !EMAIL_RE.test(email)) return "Please enter a valid email address."
  if (!CONTACT_TOPICS.includes(topic as (typeof CONTACT_TOPICS)[number])) return "Please choose a topic."
  if (message.length < 10) return "Please write a little more so we can help."
  if (message.length > LIMITS.message) return `Please keep your message under ${LIMITS.message} characters.`
  return { name, email, topic, message }
}
