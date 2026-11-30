# Security Policy

SkillSync holds student coursework, extracted skills, payment references, and optional wallet addresses. We treat reports of security issues as a priority.

Please **do not** file a public GitHub issue, pull request, or social post about a suspected vulnerability.

## Reporting a vulnerability

Email **[hello@skillssync.xyz](mailto:hello@skillssync.xyz)** with the subject `Security report`.

You can also use [GitHub private vulnerability reporting](https://github.com/CodeWithEugene/SkillsSync/security/advisories/new) if it is enabled on this repository.

### What to include

- A short description of the issue and its impact
- Steps to reproduce, or a proof of concept
- Affected URL, API route, smart contract, or environment (`www.skillssync.xyz`, preview, local)
- Your estimate of severity (optional)
- How we can reach you for follow-up

Do **not** attach real student documents, passwords, private keys, M-PESA PINs, or production dumps. Use a test account and redacted samples.

### What happens next

| Step | Target |
| --- | --- |
| Acknowledgement | Within **3 business days** |
| Initial triage | Within **7 days** of acknowledgement |
| Fix or mitigation | As soon as practical, based on severity |

We will keep you updated, and we will credit you in the advisory if you want that and the issue is valid.

## Scope

**In scope**

- [https://www.skillssync.xyz](https://www.skillssync.xyz) and the Next.js application in this repository
- Authentication and session handling (email, OTP, Google sign-in)
- Document upload, private storage, and skill extraction APIs
- Authorization / IDOR: reading or mutating another user’s documents, skills, profile, or payments
- Payment initiation and webhook handling (Lipana / M-PESA)
- Profile visibility and public profile pages (`/p/[userId]`)
- Wallet linking and on-chain attestation (profile **hash** on Base; source files must stay private)
- Secrets leaking from the repo, CI, or client bundles (`NEXT_PUBLIC_*` is public by design; service role keys, SMTP, and deployer keys are not)

**Out of scope**

- Denial of service, rate-limit exhaustion, or spam
- Social engineering, phishing, or physical attacks
- Vulnerabilities in third parties we host on (Vercel, Supabase, Lipana, Gemini, Base, email providers), unless SkillSync misconfigures them
- Reports that require a jailbroken device, a compromised email inbox, or already-leaked credentials
- Missing security headers or cookie flags with no practical exploit
- Issues that exist only on outdated browsers
- Base Sepolia faucet availability, testnet ETH, or “I deployed with an empty wallet”
- Automated scanner output with no demonstrated impact

## Supported versions

| Version | Supported |
| --- | --- |
| Production (`main`, skillssync.xyz) | Yes |
| Preview / local development | Best effort |
| Forks and unmodified third-party copies | No |

Fixes ship on `main` and are deployed to production. We do not maintain long-lived backport branches.

## Safe harbor

If you:

- act in good faith,
- avoid privacy violations, data destruction, and service disruption,
- do not access or exfiltrate more data than needed to prove the issue, and
- report privately without public disclosure before we have had a reasonable chance to fix it,

we will not pursue legal action against you for that research.

Do not run destructive tests against production. If you need a fixture account, say so in the report.

## Coordinated disclosure

Please give us time to patch before you publish. Ninety days from acknowledgement is a reasonable default; we can agree a shorter or longer window if the risk requires it.

We may publish a GitHub Security Advisory once a fix is live.

## Handling of user data (for researchers)

A valid finding often involves **authorization**, not cryptography trivia:

- Coursework lives in a **private** storage bucket; objects are meant to be readable only by the owning user (or a signed download from our API).
- Row Level Security in Postgres is the main tenant boundary. A missing `user_id` check, a leaked service role key, or a storage path that ignores the owner folder is in scope.
- On-chain records are a **hash of the skill profile**, not the documents. If a flow publishes file contents, filenames that identify a person, or a wallet–document link the user did not consent to, that is in scope.
- We never expect card numbers or M-PESA PINs in our database. If a response includes them, report it.

See also the public [Privacy Policy](https://www.skillssync.xyz/privacy).

## Secrets and development

Never commit `.env`, `.env.local`, private keys, or service role credentials. Rotate anything that lands in git history and tell us immediately.

`NEXT_PUBLIC_*` variables are compiled into the client. Only put values there that are safe to expose (Supabase URL, anon key, contract address, chain ID).

## Prefer these over “drive-by” exploits

If you find an issue in a dependency, `pnpm audit` and GitHub Dependabot are the usual path. We still welcome a private note when the dependency is reachable in production with a real exploit.

Thank you for helping keep SkillSync — and the students who trust it with their coursework — safe.
