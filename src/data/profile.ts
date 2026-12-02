import type { HighlightTone } from "@/components/HighlightPill";

export interface JourneyMilestone {
  id: string;
  period: string;
  shortLabel: string;
  title: string;
  role: string;
  tone: HighlightTone;
  summary: string;
  tags: readonly string[];
  emblem: "university" | "society" | "hcl" | "github";
  accentColor: string;
  /** Optional grade line for education entries, e.g. "9.01 / 10". */
  cgpa?: string;
}

export const PROFILE_LINKS = {
  /** Fill in to show the email button and icon in the footer. */
  email: "",
  githubLabel: "github.com/bhaavyasura7",
  githubUrl: "https://github.com/bhaavyasura7",
  /** Fill in to show the LinkedIn icon in the footer. */
  linkedinUrl: "https://www.linkedin.com/in/bhaavya-sura-39b9a2218/",
  portfolioLabel: "",
  /** Fill in to show the Resume link in the header and footer. */
  resumeUrl: "/Bhaavya_Sura_Resume.pdf",
} as const;

export const JOURNEY_MILESTONES: readonly JourneyMilestone[] = [
  {
    id: "srm",
    period: "2023 \u2013 2027",
    shortLabel: "SRM AP",
    title: "SRM University-AP, Amaravati",
    role: "B.Tech Computer Science & Engineering",
    tone: "teal",
    summary:
      "Final-year Computer Science student with a strong interest in backend engineering and distributed systems.",
    tags: ["Computer Science"],
    emblem: "university",
    accentColor: "#f9a8d4",
    cgpa: "9.01 / 10",
  },
  {
    id: "professional-society",
    period: "Aug 2024 \u2013 Apr 2026",
    shortLabel: "Prof. Societies",
    title: "Professional Societies, SRM University-AP",
    role: "Member",
    tone: "fuchsia",
    summary:
      "Organised and hosted technical talks and sessions for students, from choosing topics and lining up speakers to running the events on the day.",
    tags: ["Tech Talks", "Event Organisation", "Community"],
    emblem: "society",
    accentColor: "#f0abfc",
  },
  {
    id: "hcltech",
    period: "May \u2013 Jul 2026",
    shortLabel: "HCLTech",
    title: "HCLTech",
    role: "Machine Learning Intern",
    tone: "violet",
    summary:
      "Built Urban Grid Watch, a traffic congestion predictor using dual YOLOv8 models and OpenCV with K-Means and a tuned random forest for 5-hour forecasts, served through a Flask API on a MySQL schema with a Chart.js dashboard.",
    tags: ["Machine Learning", "YOLOv8", "Flask"],
    emblem: "hcl",
    accentColor: "#c4b5fd",
  },
] as const;

export interface WorkProject {
  id: string;
  name: string;
  kind: string;
  blurb: string;
  stack: readonly string[];
  accentColor: string;
  /** Solid card background and the dark ink used for text on it. */
  cardColor: string;
  inkColor: string;
  /** Spaced-out category line above the title. */
  eyebrow: readonly string[];
  /** Two short highlight pills under the tags. */
  highlights: readonly string[];
  /** Background of the media panel on the right of the card. */
  mediaColor: string;
  /** Optional screenshot in /public shown on the card. */
  image?: { src: string; alt: string; width: number; height: number };
  /** Optional live/demo URL; the card's "View" falls back to the full screenshot. */
  url?: string;
  /** How the screenshot is presented: a browser window or a landscape phone. */
  frame?: "browser" | "phone";
  /** Headline numbers shown on the media panel when there is no screenshot. */
  stats?: readonly { value: string; label: string }[];
}

export const WORK_PROJECTS: readonly WorkProject[] = [
  {
    id: "codewarz",
    eyebrow: ["Distributed Systems", "Competitive Programming"],
    highlights: ["Untrusted code runs in throwaway Docker sandboxes", "Live leaderboard on Redis sorted sets"],
    mediaColor: "#5b1236",
    name: "CodeWarz",
    kind: "Competitive Programming Platform",
    blurb:
      "Coding contest platform split into microservices: an API gateway, a core service on Postgres, a BullMQ job queue feeding sandboxed evaluation workers, and a real-time leaderboard.",
    stack: ["TypeScript", "React", "Node.js", "Redis", "PostgreSQL", "Docker"],
    accentColor: "#f9a8d4",
    cardColor: "#fbcfe8",
    inkColor: "#500724",
    url: "https://github.com/bhaavyasura7/CodeWarzz",
    frame: "browser",
    image: { src: "/work/codewarz.webp", alt: "CodeWarz landing page: Master the Art of Algorithmic Thinking", width: 1920, height: 1200 },
  },
  {
    id: "urban-grid-watch",
    eyebrow: ["Machine Learning", "Computer Vision"],
    highlights: ["Dual YOLOv8 vehicle detection", "Congestion forecast five hours ahead"],
    mediaColor: "#4a1d5c",
    name: "Urban Grid Watch",
    kind: "Traffic Congestion Prediction",
    blurb:
      "Counts vehicles in CCTV footage with two YOLOv8 models, weights them by type, clusters congestion into five levels and forecasts the next five hours with a random forest.",
    stack: ["Python", "YOLOv8", "OpenCV", "scikit-learn", "Flask", "MySQL"],
    accentColor: "#f5d0fe",
    cardColor: "#fae8ff",
    inkColor: "#4a044e",
    url: "https://github.com/bhaavyasura7/traffic-congestion-prediction",
    frame: "browser",
    image: { src: "/work/urban-grid-watch.webp", alt: "Urban Grid Watch dashboard with hourly congestion forecasts and model scores", width: 1920, height: 1200 },
  },
  {
    id: "openconnect",
    eyebrow: ["Real-Time", "WebRTC"],
    highlights: ["AES-GCM end-to-end encrypted chats", "Peer-to-peer WebRTC voice and video"],
    mediaColor: "#6b1d3a",
    name: "OpenConnect",
    kind: "Encrypted Messaging",
    blurb:
      "Messaging app with end-to-end encrypted private chats, WebRTC calls, group admin roles, read receipts, polls and in-chat search, with Google sign-in.",
    stack: ["React", "Node.js", "Socket.io", "WebRTC", "MongoDB"],
    accentColor: "#fda4af",
    cardColor: "#fecdd3",
    inkColor: "#4c0519",
    url: "https://github.com/bhaavyasura7/Openconnect",
    frame: "browser",
    image: { src: "/work/openconnect.webp", alt: "OpenConnect landing page: Connect freely. Chat securely.", width: 1920, height: 1147 },
  },
  {
    id: "dexter",
    eyebrow: ["AI", "Graph RAG"],
    highlights: ["1,000+ entities and relationships per corpus", "Redis caching cuts repeat-query latency by 60%"],
    mediaColor: "#4c1d3d",
    name: "Dexter",
    kind: "Graph RAG Platform",
    blurb:
      "Turns uploaded PDFs, slides and links into a Neo4j knowledge graph with LangChain and OpenAI, then answers multi-hop questions and generates interactive quizzes from it.",
    stack: ["Bun", "LangChain", "Neo4j", "OpenAI", "PostgreSQL", "Redis"],
    accentColor: "#fbcfe8",
    cardColor: "#fce7f3",
    inkColor: "#500724",
    url: "https://github.com/bhaavyasura7/Dexter",
    frame: "browser",
    image: { src: "/work/dexter.webp", alt: "Dexter landing page: Turn content into Interactive Quizzes", width: 1280, height: 800 },
  },
  {
    id: "notes-scrapper",
    eyebrow: ["Full Stack", "AI"],
    highlights: ["Puppeteer scraping with lazy-load handling", "Gemini summaries and auto-categories"],
    mediaColor: "#3f1d4e",
    name: "Notes Scrapper",
    kind: "AI Note-Taking from Any URL",
    blurb:
      "Paste a link and it scrapes the article with Puppeteer, has Gemini summarise and categorise it, and files it as a note you can search, favourite and annotate.",
    stack: ["React", "Node.js", "Puppeteer", "Gemini", "MongoDB"],
    accentColor: "#f0abfc",
    cardColor: "#f5d0fe",
    inkColor: "#4a044e",
    url: "https://github.com/bhaavyasura7/Notes_scrapper",
    frame: "browser",
    image: { src: "/work/floatnote.webp", alt: "FloatNote dashboard with note, favourite and category counts above today's scraped notes", width: 1920, height: 1200 },
  },
  {
    id: "pocketpad",
    eyebrow: ["Systems", "Low-Latency Input"],
    highlights: ["Authenticated UDP over local Wi-Fi", "Bluetooth HID mode, no receiver needed"],
    mediaColor: "#561a45",
    name: "PocketPad",
    kind: "Phone as a Game Controller",
    blurb:
      "Turns an Android phone into a game controller for Windows and macOS: a Go receiver drives a virtual gamepad from compact, authenticated UDP packets, with no accounts or cloud.",
    stack: ["Go", "Kotlin", "Android", "UDP", "Bluetooth HID"],
    accentColor: "#fda4af",
    cardColor: "#ffe4e6",
    inkColor: "#4c0519",
    url: "https://github.com/bhaavyasura7/PocketPad",
    frame: "phone",
    image: { src: "/work/pocketpad.webp", alt: "PocketPad controller screen on Android, connected at 12 ms round trip", width: 1588, height: 722 },
  },
] as const;

export const SKILL_GROUPS: readonly {
  category: string;
  items: readonly string[];
  tone: HighlightTone;
}[] = [
  { category: "Languages", items: ["Go", "Python", "TypeScript", "JavaScript", "Kotlin", "SQL"], tone: "pink" },
  { category: "Backend", items: ["Node.js", "Express.js", "Flask", "Socket.io", "WebRTC", "REST APIs"], tone: "rose" },
  { category: "AI & ML", items: ["PyTorch", "scikit-learn", "OpenCV", "OpenAI", "Ollama"], tone: "violet" },
  { category: "Data", items: ["PostgreSQL", "MongoDB", "MySQL", "SQLite", "Redis", "Apache Kafka"], tone: "fuchsia" },
  { category: "Tools", items: ["Docker", "React", "Vite", "Tailwind CSS", "Git"], tone: "pink" },
] as const;
