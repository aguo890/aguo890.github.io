/**
 * Project Data — the ONLY file to edit to add, remove, or reorder projects.
 *
 * Fields
 *   id          Stable, lowercase deep-link slug: https://aguo890.github.io/#/projects/<id>
 *   aliases     Old ids that should still resolve to this project. (optional)
 *   title, subtitle, description, highlights[], techStack[]
 *   category    "full-stack" | "controls" | "data" | "open-source" (filter tabs)
 *   visibility  "public" | "internal" | "private" | "personal" (see VISIBILITY_LABELS)
 *   status      Short state shown in the modal, e.g. "Deployed". (optional)
 *   period      Display string, e.g. "Summer 2026". (optional)
 *   image       Card / carousel image (640 px WebP).
 *   video, poster
 *   videoKind   "promo" → a product tour animated from the gallery screenshots
 *               (made in ~/Github/video-studio); plays at full speed in the modal. (optional)
 *   gallery     [{ src, thumb, alt, caption, label }] — label states where the data came from.
 *   links       { github, demo, live } — null to hide.
 *   note        Small italic note in the modal.
 *   featured    true → shows under the Featured filter.
 *
 * Projects appear in the order listed here. Gallery images live in images/projects/<id>/.
 */

const DATA = {
  demo: "Demo data (synthetic)",
  synthetic: "Synthetic data",
  simulated: "Simulated data",
  realNamesChanged: "Real data, obfuscated (names changed)",
  realScaled: "Real data, obfuscated (names changed, absolute power scaled)",
  diagram: "Diagram (no data)",
  noPlantData: "Product UI (no plant data)",
};

export const VISIBILITY_LABELS = {
  public: "Public",
  internal: "Internal · SpaceXAI",
  private: "Private · in production",
  personal: "Personal project",
};

function shot(id, name, { alt, caption, label }) {
  return {
    src: `images/projects/${id}/${name}.webp`,
    thumb: `images/projects/${id}/${name}-640.webp`,
    alt,
    caption,
    label,
  };
}

export const PROJECTS = [
  // ═══════════════════════════════════════════════════════════
  // FEATURED
  // ═══════════════════════════════════════════════════════════
  {
    id: "fabrik",
    title: "Fabrik",
    subtitle: "Production ERP/MES for Apparel Manufacturing",
    description:
      "Fabrik runs two apparel manufacturers day to day. It takes a buyer order through colour BOMs, production plans, and work orders to ledgered warehouse stock and hourly sewing output per line. Management watches an operations dashboard, a TV andon on the office screens, and a three.js 3D view of every plant and line. The whole app runs in English and Arabic.\n\nI co-built it with one other engineer. I lead the manufacturing/ERP layer and the operations dashboards.",
    highlights: [
      "Buyer orders → BOMs → production plans → work orders → ledgered inventory → hourly line output",
      "Operations dashboard (Floor, Orders, Business, Schedule) with worst-first line tiles and a line × day attainment heatmap",
      "TV andon slideshow and a three.js 3D floor view, both reading live sewing data",
      "Floor tablet for hourly entry in English and Arabic (right to left)",
      "100 pages and 5,300+ tests",
    ],
    techStack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "three.js", "next-intl (EN/AR)"],
    category: "full-stack",
    visibility: "private",
    period: "2026 – present",
    image: "images/projects/fabrik/01-floor-dashboard-640.webp",
    video: "images/projects/fabrik/promo.mp4",
    poster: "images/projects/fabrik/promo-poster.jpg",
    videoKind: "promo",
    gallery: [
      shot("fabrik", "01-floor-dashboard", {
        alt: "Fabrik floor dashboard with a KPI strip, line tiles sorted worst first, attainment by plant, and an hourly output vs target chart",
        caption: "Operations → Floor: output vs target, lines worst first, attainment by plant, and hourly output. The 1 PM dip is a 15-minute working slot after the lunch break.",
        label: DATA.demo,
      }),
      shot("fabrik", "02-3d-line", {
        alt: "three.js 3D floor view of one plant with sewing stations colored by pace and a side panel for the selected line",
        caption: "3D floor view (three.js): drill from campus to plant to one line. Stations are colored by pace, with the line's hourly output beside them.",
        label: DATA.demo,
      }),
      shot("fabrik", "03-tv-andon", {
        alt: "Dark TV andon screen with factory KPIs, a row per plant with pace efficiency, and output per clock hour",
        caption: "TV andon for the office screens: factory KPIs, each plant's pace, and output per clock hour.",
        label: DATA.demo,
      }),
      shot("fabrik", "04-tablet-entry-en", {
        alt: "Floor tablet hourly entry grid in English with style and PO, daily target, machines, and hourly output cells per line",
        caption: "Floor tablet for hourly entry: one row per line with its style and PO, daily target, and machines.",
        label: DATA.demo,
      }),
      shot("fabrik", "05-tablet-entry-ar", {
        alt: "The same floor tablet entry grid in Arabic, laid out right to left",
        caption: "The same screen in Arabic, right to left.",
        label: DATA.demo,
      }),
      shot("fabrik", "06-work-order", {
        alt: "Work order page with production item, colour BOMs, warehouses, customer POs, and a size by colour quantity matrix",
        caption: "Work order: production item, colour BOMs, source and target warehouses, customer POs, and the size × colour matrix.",
        label: DATA.demo,
      }),
      shot("fabrik", "07-warehouse-projected", {
        alt: "Warehouse stock table in projected view with on hand, reserved, on order, required by work orders, and reorder flags",
        caption: "Warehouse, projected view: on hand, reserved, on order, and required by open work orders, with reorder flags.",
        label: DATA.demo,
      }),
      shot("fabrik", "08-floor-mobile", {
        alt: "Fabrik floor dashboard on a phone with KPI cards and line tiles",
        caption: "The Floor tab on a phone.",
        label: DATA.demo,
      }),
    ],
    links: { github: null, demo: null, live: null },
    note: "Private repo. Screenshots come from a local build with demo data and neutral names.",
    featured: true,
  },

  {
    id: "academic-test-facility",
    aliases: ["jega-capstone"],
    title: "Academic Test Facility",
    subtitle: "Secure Proctored Environment for Academic Testing",
    description:
      "An open-source, full-stack application deployed by the George Washington University Computer Science program to run secure, proctored exams in a physical lab. It serves over 1,000 students per semester and gives instructors a real-time dashboard to monitor device status, manage rosters, and see the lab layout.",
    highlights: [
      "Real-time spatial room map mirroring the physical lab layout",
      "Secure RBAC with session exclusivity to prevent login sharing",
      "Dynamic roster management and bulk submission handling",
      "Automated student device status monitoring",
    ],
    techStack: ["React", "FastAPI", "MySQL", "Docker", "TypeScript", "Axios"],
    category: "full-stack",
    visibility: "public",
    status: "Deployed",
    period: "2025 – 2026",
    image: null,
    video: "images/projects/capstone.mp4",
    poster: "images/projects/capstone-poster.jpg",
    gallery: [],
    links: {
      github: "https://github.com/aguo890/capstone",
      demo: null,
      live: null,
    },
    note: "",
    featured: true,
  },

  {
    id: "linesight",
    title: "LineSight",
    subtitle: "AI-Driven Manufacturing Intelligence",
    description:
      "A B2B SaaS platform for apparel manufacturing. LineSight uses LLM-powered semantic ETL to parse messy Excel spreadsheets without rigid templates, then shows production efficiency, quality, and workforce analytics. It is built for factory managers who don't have an IT department.",
    highlights: [
      "Semantic ETL engine powered by DeepSeek-V3 with fuzzy column matching",
      "Hybrid matching: alias cache → RapidFuzz → LLM fallback, so most files never touch the model",
      "Dashboard with drag-and-drop widgets, dark mode, and 8-language RTL support",
      "RBAC across an organization → factory → production line hierarchy",
      "PII scrubbing with Microsoft Presidio before any LLM processing",
      "Background job processing with Celery + Redis",
    ],
    techStack: [
      "React 19", "TypeScript", "FastAPI", "PostgreSQL",
      "DeepSeek-V3", "Celery", "Redis", "Docker",
      "Playwright", "Tailwind CSS",
    ],
    category: "full-stack",
    visibility: "public",
    period: "2025 – 2026",
    image: null,
    video: "images/projects/Linesight.mp4",
    poster: "images/projects/linesight/01-dashboard-640.webp",
    gallery: [
      shot("linesight", "01-dashboard", {
        alt: "LineSight factory dashboard with style progress, SAM performance, top blockers, and a production chart",
        caption: "Factory dashboard: style progress, SAM performance, top blockers, and production vs plan.",
        label: DATA.demo,
      }),
      shot("linesight", "02-kpis", {
        alt: "LineSight KPIs: line efficiency against target, earned minutes, speed vs quality, and DHU quality chart",
        caption: "Line efficiency, earned minutes, speed vs quality, and DHU.",
        label: DATA.demo,
      }),
      shot("linesight", "03-file-preview", {
        alt: "Excel file preview dialog listing the first rows and 27 detected columns",
        caption: "Excel ingest: a file preview before the semantic ETL maps the columns.",
        label: DATA.demo,
      }),
    ],
    links: {
      github: "https://github.com/aguo890/linesight",
      demo: "https://drive.google.com/file/d/15tm-84NbP3e_RE5n8vTv97zNvIOZiah1/view?usp=drive_link",
      live: null,
    },
    note: "",
    featured: true,
  },

  {
    id: "lokumai",
    title: "LokumAI",
    subtitle: "Tax Optimization for Traveling Physicians",
    description:
      "A fintech platform for locum tenens physicians running S-Corps across several states. LokumAI handles multi-state payroll apportionment, checks Accountable Plan compliance, and includes an agentic assistant that does multi-step tax reasoning with cited answers (RAG).",
    highlights: [
      "Multi-state tax nexus calculator with physical presence day tracking",
      "Payroll apportionment engine with state reciprocity logic (e.g., MD→PA)",
      "Agentic assistant with a router, RAG context, and human-approved write actions",
      "Accountable Plan validation engine for IRS compliance",
      "Event-sourced audit log: every financial change is traceable",
    ],
    techStack: [
      "React", "TypeScript", "FastAPI", "MySQL",
      "OpenAI GPT-4o", "Veryfi OCR", "Docker", "Tailwind CSS",
    ],
    category: "full-stack",
    visibility: "public",
    image: null,
    video: "images/projects/LokumAI.mp4",
    poster: "images/projects/LokumAI-poster.jpg",
    gallery: [],
    links: {
      github: "https://github.com/aguo890/tax-os",
      demo: "https://drive.google.com/file/d/1-6cWK3L9uAJTZqGEh0gtmbpxBO6OLAv_/view?usp=drive_link",
      live: null,
    },
    note: "",
    featured: true,
  },

  {
    id: "neuropilot",
    title: "NeuroPilot",
    subtitle: "Brain-Computer Interface Framework",
    description:
      "An open-source framework for bi-directional brain-computer interface (BCI) applications. It ingests high-throughput neural signals and decodes them in real time with low latency for cursor control and UI navigation.",
    highlights: [
      "N1Fusion Link: simulated hardware bridge generating 100 Hz synthetic telemetry over TCP",
      "NeuroPilot Desktop: low-latency Mac/iOS Swift app with an Apple Metal rendering pipeline",
      "NeuroPilot Core: C++ engine running Kalman filters for real-time neural decoding",
      "Clinical Dashboard: React + FastAPI with TimescaleDB for remote session logging",
    ],
    techStack: [
      "Rust", "C++", "Swift", "React", "TypeScript",
      "Python", "FastAPI", "PostgreSQL", "TimescaleDB",
    ],
    category: "full-stack",
    visibility: "public",
    image: null,
    video: "images/projects/NeuroPilot.mov",
    poster: "images/projects/neuropilot/01-live-dashboard-640.webp",
    gallery: [
      shot("neuropilot", "01-live-dashboard", {
        alt: "NeuroPilot live neural dashboard with a 100-channel spike raster, cursor trajectory, and velocity vectors",
        caption: "Live neural dashboard: a 100-channel spike raster, cursor trajectory, and velocity vectors from the simulated link.",
        label: DATA.simulated,
      }),
    ],
    links: {
      github: "https://github.com/aguo890/neuropilot",
      demo: null,
      live: null,
    },
    note: "",
    featured: true,
  },

  {
    id: "job-automation-suite",
    title: "Job Automation Suite",
    subtitle: "Multi-ATS Scraper & AI CV Generator",
    description:
      "Scrapes Greenhouse, Lever, and Ashby job boards daily, ranks postings with a custom scoring algorithm, and generates a tailored LaTeX resume in one click. It has a Streamlit dashboard and runs on a scheduled GitHub Actions pipeline.",
    highlights: [
      "Ranking algorithm tuned for skill alignment",
      "CV engine on top of RenderCV for tailored PDF generation",
      "Daily scraping on GitHub Actions with anti-bot jitter",
      "Automated state persistence and backups",
      "300+ unique clones",
    ],
    techStack: [
      "Python 3.12", "Streamlit", "LaTeX", "Docker", "GitHub Actions", "OpenAI API",
    ],
    category: "open-source",
    visibility: "public",
    image: null,
    video: "images/projects/job-scraping-app.mp4",
    poster: "images/projects/job-scraping-app-poster.jpg",
    gallery: [],
    links: {
      github: "https://github.com/aguo890/Job-Automation-Suite",
      demo: null,
      live: null,
    },
    note: "",
    featured: true,
  },

  // ═══════════════════════════════════════════════════════════
  // OPEN SOURCE & OTHER PROJECTS
  // ═══════════════════════════════════════════════════════════
  {
    id: "job-scraping-app",
    title: "Job Scraping Engine",
    subtitle: "Multi-ATS Aggregator with AI Scoring",
    description:
      "An automated job intelligence platform that scrapes Greenhouse, Lever, and Ashby APIs daily via GitHub Actions, scores postings with a configurable keyword algorithm, and generates ranked digest reports. Features applied-job persistence, ghost-job detection, and optional GPT-powered analysis for resume tailoring and interview prep.",
    highlights: [],
    techStack: [
      "Python", "GitHub Actions", "OpenAI API",
      "Greenhouse API", "Lever API", "Ashby GraphQL",
    ],
    category: "open-source",
    visibility: "public",
    image: null,
    video: "images/projects/job-scraping-app.mp4",
    poster: "images/projects/job-scraping-app-poster.jpg",
    gallery: [],
    links: {
      github: "https://github.com/aguo890/job-scraping-app",
      demo: null,
      live: null,
    },
    note: null,
    featured: false,
  },
  {
    id: "rendercv",
    title: "RenderCV",
    subtitle: "Open-Source CV Generator — Contributor",
    description:
      "Contributing to RenderCV, a popular open-source YAML-to-PDF resume generator on PyPI. Built a custom web application layer with live preview, download functionality, and real-time PNG rendering on top of the core LaTeX pipeline.",
    highlights: [],
    techStack: ["Python", "FastAPI", "LaTeX", "Pydantic", "Jinja2", "YAML"],
    category: "open-source",
    visibility: "public",
    image: null,
    video: "images/projects/rendercv.mp4",
    poster: "images/projects/rendercv-poster.jpg",
    gallery: [],
    links: {
      github: "https://github.com/aguo890/rendercv",
      demo: null,
      live: "https://rendercv.com",
    },
    note: "Fork of rendercv/rendercv",
    featured: false,
  },
  {
    id: "esports-analysis",
    title: "Statistical Analysis in Esports",
    subtitle: "Published Research Paper",
    description:
      "Performed EDA on 400,000+ League of Legends matches and applied regression models to determine the statistical significance of in-game resources on match outcomes. Published in the Journal of Student Research.",
    highlights: [],
    techStack: ["R", "dplyr", "ggplot2", "Statistical Modeling"],
    category: "data",
    visibility: "public",
    image: "images/fulls/Statistical-Analysis-in-Esports.jpg",
    gallery: [],
    links: {
      github: null,
      demo: null,
      live: "https://www.jsr.org/preprints/index.php/scholarlaunch/preprint/view/153",
    },
    note: null,
    featured: false,
  },
  {
    id: "content-pipeline",
    title: "AI-Powered Content Pipeline",
    subtitle: "Automated Social Media Engine",
    description:
      "An automated pipeline that generates and deploys video content across TikTok and other platforms, fully orchestrated with cron jobs in a Linux environment.",
    highlights: [],
    techStack: ["Python", "REST APIs", "Shell Scripting", "Cron", "Linux"],
    category: "data",
    visibility: "public",
    image: "images/fulls/AI-Powered_Content_Pipeline.jpg",
    gallery: [],
    links: {
      github: "https://github.com/aguo890/ImprovedVideoBot",
      demo: null,
      live: "https://www.tiktok.com/@crazystorylord",
    },
    note: null,
    featured: false,
  },
  {
    id: "graduate-application",
    title: "Graduate Application System",
    subtitle: "Full-Stack App with AI Chatbot",
    description:
      "Led a team of 6 to build a full-stack graduate application platform featuring an AI chatbot for user support, with cloud deployment on AWS and a MySQL-backed architecture.",
    highlights: [],
    techStack: ["Python", "Flask", "MySQL", "AWS", "Gemini API", "JavaScript"],
    category: "full-stack",
    visibility: "public",
    image: "images/fulls/Graduate_Application_System.jpg",
    gallery: [],
    links: {
      github: "https://github.com/aguo890/project-phase-i-are-we-cooked",
      demo: "https://www.youtube.com/watch?v=TcF3sAtyHhM",
      live: null,
    },
    youtubeId: "TcF3sAtyHhM",
    note: "GitHub access on request.",
    featured: false,
  },
];

/** Looks up a project by id or legacy alias. */
export function findProject(id) {
  return PROJECTS.find(p => p.id === id || (p.aliases || []).includes(id)) || null;
}
