export const INDUSTRIES = [
  "Technology",
  "Data and AI",
  "Healthcare",
  "Finance",
  "Energy and Climate",
  "Marketing and Media",
  "Design",
  "Engineering",
  "Agriculture",
] as const

export type Industry = (typeof INDUSTRIES)[number]

export type CareerPath = {
  title: string
  industry: Industry
  summary: string
  whyNow: string
  skills: string[]
}

// Curated, qualitative list. No salary or growth figures, so nothing here goes stale or needs a source.
export const CAREER_PATHS: CareerPath[] = [
  {
    title: "Software Engineer",
    industry: "Technology",
    summary: "Builds and maintains the apps and services people use every day.",
    whyNow: "Every sector now runs on software, from banks to clinics to farms.",
    skills: ["JavaScript or Python", "Git", "APIs", "Testing", "Problem solving"],
  },
  {
    title: "Cloud Engineer",
    industry: "Technology",
    summary: "Sets up and runs the servers, networks and storage that apps live on.",
    whyNow: "Companies keep moving their systems to the cloud and need people to run them well.",
    skills: ["Linux", "Networking", "AWS, Azure or GCP", "Infrastructure as code", "Monitoring"],
  },
  {
    title: "Cybersecurity Analyst",
    industry: "Technology",
    summary: "Watches for attacks, finds weak spots and helps teams fix them.",
    whyNow: "More services online means more attacks, and too few people to stop them.",
    skills: ["Networking", "Threat analysis", "Security tools", "Incident response", "Risk assessment"],
  },
  {
    title: "Data Analyst",
    industry: "Data and AI",
    summary: "Turns raw numbers into clear answers that guide business decisions.",
    whyNow: "Teams collect more data than ever and need people who can explain it.",
    skills: ["SQL", "Excel", "Data visualisation", "Statistics", "Storytelling with data"],
  },
  {
    title: "Machine Learning Engineer",
    industry: "Data and AI",
    summary: "Builds, trains and ships the models behind AI features.",
    whyNow: "AI has moved from research into real products, and teams need people to ship it.",
    skills: ["Python", "Machine learning", "Data pipelines", "Model evaluation", "MLOps"],
  },
  {
    title: "AI Product Specialist",
    industry: "Data and AI",
    summary: "Works out where AI tools help a team and helps people use them well.",
    whyNow: "Organisations are adopting AI tools quickly and need people who bridge tech and work.",
    skills: ["Prompt design", "Workflow analysis", "Evaluation", "Communication", "Product sense"],
  },
  {
    title: "Health Informatics Specialist",
    industry: "Healthcare",
    summary: "Manages patient data systems so care teams have the right records.",
    whyNow: "Hospitals and clinics are switching to digital records and health apps.",
    skills: ["Health records systems", "Data quality", "SQL", "Privacy rules", "Training users"],
  },
  {
    title: "Public Health Analyst",
    industry: "Healthcare",
    summary: "Studies health data to spot trends and plan programmes that work.",
    whyNow: "Governments and NGOs rely on evidence to plan for disease and health services.",
    skills: ["Epidemiology", "Statistics", "Survey design", "Data visualisation", "Report writing"],
  },
  {
    title: "Financial Analyst",
    industry: "Finance",
    summary: "Builds models and forecasts that help leaders decide where money goes.",
    whyNow: "Every growing business needs sharp planning and clear numbers.",
    skills: ["Financial modelling", "Excel", "Accounting basics", "Forecasting", "Presentation"],
  },
  {
    title: "Fintech Product Analyst",
    industry: "Finance",
    summary: "Improves digital payment, lending and savings products using real user data.",
    whyNow: "Mobile money and digital banking keep reaching new customers.",
    skills: ["Product analytics", "SQL", "Payments knowledge", "User research", "Compliance basics"],
  },
  {
    title: "Risk and Compliance Officer",
    industry: "Finance",
    summary: "Makes sure a company follows the rules and spots risks early.",
    whyNow: "New rules for data, lending and digital money keep arriving.",
    skills: ["Regulation", "Risk assessment", "Auditing", "Attention to detail", "Report writing"],
  },
  {
    title: "Solar Energy Technician",
    industry: "Energy and Climate",
    summary: "Designs, installs and maintains solar systems for homes and businesses.",
    whyNow: "Solar is one of the fastest ways to bring power to homes and firms off the grid.",
    skills: ["Electrical basics", "System sizing", "Installation", "Safety", "Maintenance"],
  },
  {
    title: "Sustainability Analyst",
    industry: "Energy and Climate",
    summary: "Measures a company's environmental impact and plans how to cut it.",
    whyNow: "Investors and buyers increasingly ask companies to report their emissions.",
    skills: ["Carbon accounting", "Data analysis", "ESG reporting", "Research", "Stakeholder communication"],
  },
  {
    title: "Digital Marketer",
    industry: "Marketing and Media",
    summary: "Grows a brand's audience through search, social media and email.",
    whyNow: "Customers find products online first, so every business needs to be seen there.",
    skills: ["SEO", "Social media", "Content writing", "Analytics", "Paid ads"],
  },
  {
    title: "Content Creator and Strategist",
    industry: "Marketing and Media",
    summary: "Plans and makes videos, posts and articles that people want to follow.",
    whyNow: "Brands now compete for attention on video and social platforms.",
    skills: ["Storytelling", "Video editing", "Copywriting", "Audience research", "Planning"],
  },
  {
    title: "UX Designer",
    industry: "Design",
    summary: "Researches what users need and designs products that are easy to use.",
    whyNow: "Good design is how digital products stand out in a crowded market.",
    skills: ["User research", "Wireframing", "Figma", "Prototyping", "Usability testing"],
  },
  {
    title: "Product Designer",
    industry: "Design",
    summary: "Shapes how a product looks, works and feels from first sketch to launch.",
    whyNow: "Startups and large firms alike need designers who think about the whole product.",
    skills: ["Interaction design", "Visual design", "Design systems", "Prototyping", "Collaboration"],
  },
  {
    title: "Civil Engineer",
    industry: "Engineering",
    summary: "Plans and oversees roads, bridges, water systems and buildings.",
    whyNow: "Fast growing cities need housing, transport and clean water.",
    skills: ["Structural analysis", "AutoCAD", "Project management", "Site supervision", "Building codes"],
  },
  {
    title: "Electrical Engineer",
    industry: "Engineering",
    summary: "Designs power, control and electronic systems.",
    whyNow: "Grids, factories and electric vehicles all need new electrical work.",
    skills: ["Circuit design", "Power systems", "Control systems", "Simulation tools", "Safety standards"],
  },
  {
    title: "Agritech Specialist",
    industry: "Agriculture",
    summary: "Brings tools like sensors, data and mobile apps to farms to raise yields.",
    whyNow: "Farmers face climate pressure and are turning to technology to cope.",
    skills: ["Agronomy", "Data collection", "Mobile tools", "Farmer training", "Supply chains"],
  },
  {
    title: "Agribusiness Manager",
    industry: "Agriculture",
    summary: "Runs the business side of farming, from sourcing to sales.",
    whyNow: "Food demand keeps growing and farms need sharper business skills.",
    skills: ["Business planning", "Supply chains", "Finance basics", "Marketing", "Negotiation"],
  },
]
