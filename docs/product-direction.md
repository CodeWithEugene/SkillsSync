# Product direction

Written 30 November 2026 from Eugene's notes. This is the direction for the next version of SkillsSync. The current code still reflects the student and coursework version.

## Positioning

> Tell us the role you want and what you already know. We'll show you what employers are asking for, which skill to work on first, where to learn it, and a practical way to show you can do it.

## Who it is for

SkillsSync moves beyond students. It serves anyone who wants to reach the next step in their career.

- Students and recent graduates choosing their first role
- Professionals who want to stay competitive in the job they have
- People who want to move into a new job or industry

Most of them do not know which skills are in demand in the field they want to join. Learning platforms already exist. What is missing is a guide that tells people which skills matter for which jobs, how to get them and what to do next.

## What changes

1. **Careers come first.** The product starts from the role a person wants and the skills employers in that field are asking for right now, both technical and non technical.
2. **Input is what the person studied or learned.** We stop relying on uploaded class notes, since few people have them. A person tells us their degree, courses, work experience or what they plan to study. For example, a computer science graduate who wants to become a software engineer already has some skills, so we show the ones they still need.
3. **Recommendations come from matching.** We compare the skills a person has with the skills the role and the market demand, then rank what to learn first.
4. **A roadmap people can act on.** Each skill links to where to learn it, a practical task that proves it and a work sample to show in an interview.
5. **We walk the journey with them.** Reminders and progress tracking keep people moving from school to a first job and on to the next level of their career.

# Product review

This section pressure tests the direction above. It is written to be argued with. Figures marked as hypotheses are guesses to test with real users, not facts.

## The verdict in short

The direction is right and the insight is real. People are not short of courses. They are short of a trustworthy answer to "what should I learn next for the job I want, here, now" and of someone keeping them on track.

The plan as written has one fatal weakness. Everything it promises, a general AI assistant can already say in one reply. If SkillsSync is a nicer interface over the same model, it loses. It wins only if it owns three things a chat window does not have.

1. **Live local demand data.** Counted from real job posts in Kenya and East Africa, refreshed every week, with evidence a person can check.
2. **Memory and follow through.** A saved profile, a roadmap that updates as they progress, and reminders that reach them on WhatsApp, SMS and email.
3. **Proof employers trust.** Practical tasks and work samples that are reviewed, so finishing a roadmap means something to a recruiter.

Build those three and SkillsSync becomes the place people come back to. Skip them and it is a wrapper.

## Sharpen the problem

"Anyone who wants to upskill" is the long term audience, not the starting one. A product for everyone is marketed to no one. Pick a beachhead where the pain is sharpest and SkillsSync already has an advantage.

**Recommended beachhead.** Final year students and early career people, from the last year of university to about five years into work, in Kenya, aiming at a short list of role families.

- Software engineering
- Data and analytics
- Product and UX design
- Digital marketing
- Finance and accounting

These roles have enough job posts to measure demand, clear skills, and plenty of free learning resources. The team already has a campus foothold at JKUAT. Professionals who want to switch or move up come next, once the data and the roadmap work.

**The jobs a user hires SkillsSync for**

- "Tell me honestly how far I am from this role."
- "Tell me the one thing to learn this week, and where, cheaply."
- "Give me something I can show in an interview."
- "Do not let me give up after week two."

Every feature should serve one of these four. Anything that does not is a distraction.

## Why people would use this instead of asking an AI

Be honest about this. For a one off question, many people will ask a general assistant, and that is fine. SkillsSync has to be better at the things that matter after the first answer.

| A general AI assistant | SkillsSync |
|---|---|
| Answers from training data that may be a year or more old | Answers from job posts collected this month in Nairobi, Mombasa and remote roles open to Kenyans |
| Cannot show its evidence | Shows the evidence, for example how many data analyst posts this month asked for Power BI and which employers posted them |
| Forgets you when the chat ends | Keeps your profile, your roadmap and your progress |
| Waits for you to come back | Reminds you by email, WhatsApp or SMS and adjusts the plan when you fall behind |
| Suggests generic, often paid global courses | Suggests free and local options first, with cost in shillings and time per week |
| Gives advice | Gives a practical task, reviews the work sample and lets you share it with employers |

The table is the pitch. If any row is not true in the product, the pitch is not true either.

## The product, end to end

**1. Onboarding in about two minutes.** The person picks a target role and tells us what they know. Options are their degree and university, courses or certificates, past jobs, a CV upload or a LinkedIn profile link. Uploaded class notes stop being the main input and become optional evidence.

**2. Skill profile.** We turn their inputs into skills from one shared skills list. A degree maps to the skills its course units teach. A CV and work history add more. A short self check, and later quick quizzes, separate "studied it" from "can do it".

**3. Gap report.** For the target role we show skills they have, skills they are missing and how much each matters, with the job post evidence behind every claim. This is the free hook and the thing people share.

**4. Roadmap.** Missing skills in the order that pays off fastest. Each step has three parts.
- **Learn.** One or two vetted resources, free first, with cost and hours.
- **Do.** A practical task close to real work in that role.
- **Show.** A work sample that goes into a public profile.

**5. Walk the journey.** A weekly nudge by email, WhatsApp or SMS with one next action, a streak, and a monthly re check against fresh market data. When the market moves, the roadmap moves.

**6. Ready for work.** When a person reaches a threshold for a role, they see matching jobs and can share their profile and work samples. Later, employers search verified candidates.

### What to cut or park from the current product

- **Base on chain attestations.** Interesting technology, wrong problem. Recruiters in this market do not check blockchains. Park it.
- **Pay per upload.** It charges for the step we are removing and punishes the behaviour we want. Remove it.
- **Notes and document upload as the main input.** Keep it as optional evidence only.
- **USSD menu.** Keep SMS and WhatsApp for reminders, which reach people without smartphones or data. Park the USSD menu unless a partner needs it.
- **Features that are not on the core loop.** Insights, compare and courses should fold into the gap report and roadmap or go.

## How it works under the hood

### Skills list

Everything depends on one shared list of skills that job posts, degrees, CVs and resources all map to. Without it, matching is guesswork.

- Start from free public lists. ESCO from the EU has about 13,000 skills with descriptions and synonyms. Lightcast Open Skills is free with registration. O*NET, which SkillsSync already imports, has a technology skills list with flags for in demand tools.
- Do not rely on O*NET alone. Its main skill names are broad, such as "Programming" or "Critical Thinking", and it describes the US market. That is why today's guidance feels generic.
- Keep our own layer on top with local names, aliases and new tools, for example M-Pesa Daraja API, KRA iTax and local accounting packages.

### Market demand data

This is the moat, so it gets the most care.

1. **Collect.** Gather job posts from Kenyan job boards, company career pages and remote job boards. Prefer official feeds, partnerships and permitted access. Respect each site's terms and robots rules. Licensed data from providers like Lightcast is an option once there is revenue.
2. **Clean.** Remove duplicates, the same post appears on several boards. Normalise job titles into our role families and record location, seniority and salary when stated.
3. **Extract.** Use an AI model to pull skills out of each post and map them to the skills list. Keep the model's output structured and validated.
4. **Aggregate.** Each week, count for every role, region and seniority how often each skill appears, how fast that share is growing and what salaries come with it.
5. **Score "hot".** A skill is hot for a role when many posts ask for it, its share is growing and it comes with higher pay. Publish the formula so people can trust it.
6. **Watch the sample size.** Kenya will have thin data for some roles. Show the number of posts behind every figure, combine local posts with remote roles open to Kenyans, and fall back to global data with a clear label when local data is too thin.

### People's skills

- **Degree to skills.** Build a map from the top 30 or so Kenyan degree programmes to the skills their course units cover, starting with JKUAT and the other large universities. This replaces the need for notes, and it is hard for others to copy.
- **CV and LinkedIn.** Parse with the same extraction pipeline used for job posts.
- **Verification.** Self rating first, then short quizzes and reviewed tasks. Every skill has a confidence level, from "studied" to "proved".

### Matching and the roadmap

- Matching should be **deterministic and explainable**. Score the gap with plain maths on skills list IDs, weighted by how much each skill matters for the role. The same inputs always give the same result.
- Use the AI model to **explain and write**, not to decide. It writes the summary, the task brief and the encouragement, always citing the numbers it was given.
- Order the roadmap by value and effort. That means high demand skills first, skills that unlock other skills first, and quick wins early to build momentum.

### Learning resources

A curated catalogue, not a search engine. For each skill there are a few resources, each with provider, cost in shillings, hours, format, level and whether it gives a certificate. Free and local options come first. Partners such as bootcamps and course platforms can pay to be listed, clearly labelled. The team checks the catalogue every quarter.

### Reminders

Follow through runs on three channels, and each person picks the ones they want.

- **Email through Brevo**, already connected and the cheapest channel. It carries the weekly plan, progress summaries, the monthly market update for their role and nudges when they fall behind. Email is also where longer content fits, such as a task brief or feedback on a work sample.
- **WhatsApp Business messages** for short, timely nudges, since most users read WhatsApp first.
- **SMS through Africa's Talking**, already connected for USSD, for people without data or smartphones.

Each nudge carries one next action, not a list. Track which channel each person actually responds to and send more through that one.

### Do we need to train our own AI model?

**No, not now.** The value is in the data, the skills list and the follow through, not in model weights.

- Use hosted models, as SkillsSync already does with Gemini, for extraction and writing, with structured output and validation.
- Build a test set of about 300 job posts and 100 CVs labelled by hand. Measure how accurately the model extracts skills and check every change against it. This is the real "training" work.
- Consider fine tuning a small open model only later, when volume makes hosted model costs hurt. The labelled data from the step above is exactly what fine tuning would need, so nothing is wasted.

### What can be reused from today's code

Auth and database on Supabase, the O*NET import, the career guidance flow as a starting point for the gap report, the roadmap screens, payments through Paystack and Lipana with M-Pesa, Brevo email and Africa's Talking. The document pipeline becomes one optional input instead of the centre.

## Web app or mobile app

**Stay a web app for now, and make it installable.** A native mobile app is not needed to deliver this plan, and building one now would split a small team across two codebases before the core loop is proven.

Why the web app is enough today

- **Follow through does not need an app.** The habit loop runs on email, WhatsApp and SMS, which every user already opens. A native app's main advantage, push notifications, is covered.
- **Installable web app.** The web app can be added to the home screen with its own icon and full screen view, and it can send push notifications. This works on Android and on iPhone once installed.
- **Light for our users.** Many users in Kenya have Android phones with little storage and pay for data. A web app needs no download from a store and no updates.
- **Distribution is links.** Growth comes from shared reports, gap checks and WhatsApp groups. A link opens straight into the product, while an app store adds a download step where people drop off.
- **Speed.** One codebase on Vercel ships fixes the same day, with no store review.

When to build a native app

Revisit this when at least one of these is true.

- Week 4 retention shows that email, WhatsApp and SMS nudges are not enough and users ask for an app.
- The product adds daily use features, such as short daily practice or quizzes, where an app feels better.
- Learning has to work offline for long stretches, such as downloaded lessons.
- An employer, university or programme partner requires an app store listing.

If that day comes, build with React Native or Expo so most product logic and the backend stay shared with the web app. Wrapping the web app for the stores is a cheaper first step if the only goal is a store listing.

## Pricing and who pays

Individuals in Kenya are price sensitive and subscriptions churn. Plan for several payers, and expect institutions to bring in most of the early revenue.

| Who pays | What they get | Price to test (hypothesis) |
|---|---|---|
| Individuals, free tier | Gap report and roadmap for one role, monthly market updates | Free |
| Individuals, Pro | Weekly updates, several roles, WhatsApp coaching, reviewed work samples, CV feedback | About KES 300 to 500 a month, or a cheaper 3 month pass paid with M-Pesa |
| Universities and career offices | Dashboards on student readiness, cohort roadmaps, reports for accreditation | Per student per year, priced against what they spend on career fairs today |
| Bootcamps and course providers | Listing in roadmaps, demand data to plan courses | Featured listings or a share of referred enrolments |
| Employers and recruiters | Search candidates with proved skills and work samples | Per hire or a monthly seat |
| Youth employment programmes and foundations | Skills data and outcome tracking for funded cohorts | Programme contracts |

Test prices with real people before building billing. A landing page with two price options and an M-Pesa pre order tells you more than a survey.

## Getting it to market

- **Lead with the data.** Publish a free "Hottest skills in Kenya" report every month for each role family, with charts and the number of posts behind each figure. It earns press, shares on LinkedIn, X, TikTok and WhatsApp, ranks in search and proves the product works.
- **Campus first.** Student ambassadors at JKUAT, then two or three other universities. Run "find your gap in 10 minutes" sessions with career offices.
- **Communities.** Tech and finance WhatsApp groups, developer communities and alumni networks. Share real gap reports with permission.
- **The loop.** Report, then free gap check, then roadmap, then reminders, then Pro or an institution licence.
- **Outcome stories.** Every user who lands a job or a raise becomes a case study with their permission. Over time these matter more than any ad.

## Measuring whether it works

- **Activation.** Share of sign ups who see their gap report.
- **Week 4 retention.** Share still completing roadmap steps after four weeks. This is the hardest number in learning products.
- **Proof.** Work samples completed per active user.
- **Outcomes, the north star.** Interviews, offers and raises reported by users. Ask at 30, 90 and 180 days.
- **Data health.** Job posts collected per week per role, extraction accuracy on the test set, and freshness.

## Gaps and risks

- **Data access.** Collecting job posts without permission can break site terms and the Kenya Data Protection Act 2019. Get partnerships or permitted feeds early and register with the Office of the Data Protection Commissioner before scaling.
- **Thin data.** Some roles will have too few local posts to call a skill hot. Show sample sizes and never present a guess as a trend.
- **Trust.** One wrong "hot skill" claim that a recruiter laughs at can sink credibility. Cite evidence everywhere and let users flag errors.
- **AI mistakes.** Keep scoring deterministic, keep the model to extraction and writing, and test every change against the labelled set.
- **Motivation drop off.** Most learners quit early. Small weekly steps, streaks, a cohort or buddy option and visible progress matter as much as the data.
- **Competition.** LinkedIn, Coursera, local job boards like Fuzu and BrighterMonday, bootcamps, and general AI assistants can all move into this space. The defence is local data, degree mapping and proved skills, built fast.
- **Proving outcomes takes time.** Job outcomes appear months later. Start tracking from the first user.
- **Scope creep.** The current codebase already spreads across documents, blockchain, USSD and payments. The new direction only works if the team says no to most things.
- **Naming.** The code and docs use both SkillSync and SkillsSync. Pick one before marketing starts.
- **Team capacity.** The data pipeline, the skills list and the degree map are ongoing work, not one off builds. Budget time for them every week.

## A 90 day plan

**Weeks 1 to 2. Talk to people.** Interview 20 target users and 5 recruiters or HR leads. Confirm the five role families. Ask what they would pay and what would make them trust a recommendation.

**Weeks 2 to 6. Build the data core.** Skills list with local aliases, job post collection for the five role families, AI extraction, the labelled test set and weekly aggregation. Publish the first monthly skills report.

**Weeks 4 to 8. Rebuild the core loop.** New onboarding from degree, CV and work history, the gap report with evidence, the roadmap with learn, do and show steps, and email reminders first, then WhatsApp and SMS.

**Weeks 8 to 12. Pilot and charge.** Run a pilot with one university career office, test Pro pricing with M-Pesa, and measure activation, week 4 retention and early outcomes. Decide what to double down on.

## Decisions for Eugene

1. Confirm the beachhead. Early career in Kenya across the five role families, or a different focus.
2. Approve parking Base attestations, pay per upload, USSD menus and document upload as the main input.
3. Choose how to get job post data. Partnerships and permitted feeds first, or licensed data.
4. Choose the first paying customer to chase. A university career office or individuals on Pro.
5. Settle the name, SkillSync or SkillsSync.
