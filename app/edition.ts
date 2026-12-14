export type Project = {
  id: string;
  name: string;
  desk: string;
  headline: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  stack: string;
  year: string;
  image: { src: string; alt: string; caption: string; width: number; height: number };
  details: readonly string[];
  repository?: string;
  action?: { label: string; url: string };
  dispatch?: { headline: string; summary: string };
  paperclip?: boolean;
};

type Edition = {
  name: string;
  shortName: string;
  role: string;
  paper: string;
  location: string;
  timeZone: string;
  established: number;
  volume: string;
  issue: string;
  email: string;
  portrait: { src: string; alt: string; caption: string; width: number; height: number };
  frontPageDeck: string;
  introduction: string;
  pullQuote: string;
  availability: string;
  story: { headline: string; subheadline: string; quoteCredit: string };
  seo: {
    title: string;
    description: string;
    socialImage: { src: string; alt: string; width: number; height: number };
  };
  profile: readonly string[];
  links: readonly { label: string; url: string }[];
  projects: readonly [Project, ...Project[]];
  experience: readonly {
    date: string;
    dateTime: string;
    role: string;
    organization: string;
    detail: string;
  }[];
  education: readonly { year: string; dateTime?: string; detail: string }[];
  skills: readonly { name: string; tools: string }[];
};

// Portfolio content for the printed intro, the live front page and project pages.
// Keep the name and paper identical everywhere for entity consistency.
export const edition: Edition = {
  name: "Preshak Bhattarai",
  shortName: "Preshak",
  role: "Computer Vision & Agentic AI Engineer",
  paper: "Preshak Bhattarai",
  location: "Green Bay, Wisconsin",
  timeZone: "America/Chicago",
  established: 2026,
  volume: "I",
  issue: "001",
  email: "preshak07@gmail.com",
  portrait: {
    src: "/images/preshak-portrait.webp",
    alt: "Black-and-white editorial portrait of Preshak Bhattarai holding a black placard with a live visitor number and date",
    caption: "Preshak Bhattarai, computer vision and security student",
    width: 1086,
    height: 1375,
  },
  frontPageDeck: "“Teaching machines to see, and to spot the fake.”",
  introduction:
    "In Green Bay, Preshak Bhattarai trains computer-vision models and builds LLM-powered tools. His work spans flood mapping from satellite imagery, deepfake and spoofing detection, and a multilingual healthcare chatbot.",
  pullQuote: "I train models that see through floods, fakes and language barriers.",
  availability: "Open to internships and research roles",
  story: {
    headline: "The student behind the models",
    subheadline: "A security major with a weakness for machine learning.",
    quoteCredit: "Preshak Bhattarai, from his portfolio",
  },
  profile: [
    "Preshak Bhattarai is a Computer Science (Cyber Security) undergraduate at the University of Wisconsin–Green Bay, where he maintains a 3.7 GPA and expects to graduate in December 2029. He is a Break Through Tech Agentic AI and Machine Learning Fellow, selected from more than 4,200 applicants, and an AWS Certified Cloud Practitioner.",
    "His research examines how CNN-based models can harden biometric authentication against presentation attacks and deepfakes. He has also built a secure, role-based database for international student records and cut manual validation time by 40% with Python automation.",
  ],
  links: [
    { label: "GitHub", url: "https://github.com/preshack" },
    { label: "LinkedIn", url: "https://linkedin.com/in/preshak" },
    { label: "Website", url: "https://www.preshak.com.np/" },
  ],
  // The first project is featured on the front page and leads Selected Work.
  projects: [
    {
      id: "pravah",
      name: "PRAVAH",
      desk: "Satellite Desk",
      headline: "A U-Net reads the floodwater from orbit",
      description:
        "A six-channel U-Net trained from scratch to segment floodwater in Sentinel-2 imagery, with tiled inference, OpenStreetMap exposure counts and a Streamlit operations dashboard.",
      seoTitle: "PRAVAH: Satellite Flood Mapping",
      seoDescription:
        "PRAVAH is a U-Net flood-mapping project by Preshak Bhattarai and Team 12, trained on Sen1Floods11 and paired with a Streamlit satellite dashboard.",
      stack:
        "Python · PyTorch · U-Net · Sentinel-2 · Streamlit · OpenStreetMap",
      year: "2026",
      dispatch: {
        headline: "Flood maps, filed from orbit",
        summary: "A U-Net trained from scratch finds floodwater in satellite images.",
      },
      image: {
        src: "/images/pravah-cover.webp",
        alt: "PRAVAH cover art with the project name set over a red-lit Himalayan river valley",
        caption:
          "PRAVAH reads Sentinel-2 scenes into floodwater masks and infrastructure exposure.",
        width: 1672,
        height: 941,
      },
      details: [
        "PRAVAH was Team 12's entry for the NVIDIA CIQ Hackathon in November 2026. The working path trains a small six-channel optical U-Net from scratch, runs tiled inference over large scenes, and stitches the tiles back into a georeferenced water mask.",
        "The completed local run used 251 training images and selected its checkpoint on validation water IoU. On 88 official Sen1Floods11 test images it reported water precision 0.8776, recall 0.9244, F1 0.9004 and IoU 0.8188. A separate 15-image Bolivia holdout scored F1 0.8766 and IoU 0.7803. These are retrospective water-segmentation scores, not a validated Nepal forecast.",
        "Predicted water masks are intersected with OpenStreetMap buildings and roads to estimate exposure. The repository is explicit that its current OSM extracts are later context over historical imagery, so they are not event-time damage estimates. The project applies strict time cutoffs and a persistence baseline to prevent data leakage, and its Streamlit dashboard pairs gauge readings with a simulated 15-day scenario.",
        "Nepal optical inference and live Fuzzball deployment remain unverified in the upstream notes. The public repository is the team's source of record for the model, the handoff documents and the limits of the current results.",
      ],
      repository: "https://github.com/shrestha-sachin/pravah",
    },
    {
      id: "healthbridge",
      name: "HealthBridge",
      desk: "Health Desk",
      headline: "Medicine in nine languages, on WhatsApp",
      description:
        "A WhatsApp health assistant for immigrant families and caregivers, with drug-interaction checks, symptom triage, prescription OCR and clinic navigation in 9+ languages.",
      seoTitle: "HealthBridge: Multilingual Health AI",
      seoDescription:
        "HealthBridge is a Hack Princeton health assistant by Preshak Bhattarai, combining WhatsApp, MedGemma OCR, K2 reasoning and federal drug and clinic data.",
      stack:
        "TypeScript · Fastify · MedGemma 4B · K2 Think V2 · OpenFDA · CMS",
      year: "2026",
      paperclip: true,
      image: {
        src: "/images/healthbridge-cover.webp",
        alt: "HealthBridge cover art showing a woman photographing a prescription with her phone",
        caption:
          "HealthBridge turns a prescription photo into a plain-language answer in the user's language.",
        width: 1672,
        height: 941,
      },
      details: [
        "HealthBridge was built in 36 hours at Hack Princeton Spring 2026, where it won 3rd Prize and Best Use of the K2 API. I led the backend, connecting drug-interaction checks and symptom triage across 9+ languages.",
        "MedGemma 4B reads prescription images while K2 Think V2 handles reasoning and explanation. Critical decisions stay deterministic: FDA FAERS supplies adverse-event evidence, CMS supplies 1,400+ federally qualified health centers, and regex handles emergency keywords before any model is called.",
        "The backend is a TypeScript Fastify service. Phone numbers are hashed, prescription images are processed in memory, and the system does not require an account or store PHI at rest.",
      ],
      repository: "https://github.com/preshack/healthbridge",
      action: {
        label: "Visit the landing page",
        url: "https://health-bridge-theta.vercel.app",
      },
    },
    {
      id: "mockdeu",
      name: "MockDeu",
      desk: "Student Desk",
      headline: "Rehearsing the visa interview before the real one",
      description:
        "A voice-driven F-1 and B1/B2 visa interview simulator with officer personas, live speech and a written critique after each session.",
      seoTitle: "MockDeu: AI Visa Interview Practice",
      seoDescription:
        "MockDeu is Preshak Bhattarai's voice-first visa interview simulator for F-1 and B1/B2 applicants, built with Python, AssemblyAI speech and OpenRouter models.",
      stack: "Python · OpenRouter LLMs · AssemblyAI STT · pyttsx3 TTS",
      year: "2025",
      image: {
        src: "/images/mockdeu-cover.webp",
        alt: "MockDeu cover art of a visa applicant speaking through a consular window",
        caption:
          "MockDeu runs a full interview, then returns a transcript and a critique.",
        width: 1671,
        height: 941,
      },
      details: [
        "MockDeu is a voice-first rehearsal room for F-1 and B1/B2 visa interviews. It runs as a command-line tool or an Embassy-themed desktop GUI, with officer personas ranging from friendly to skeptical.",
        "The pipeline uses AssemblyAI for speech-to-text, an OpenRouter-hosted language model for interview logic, and pyttsx3 for speech. After the session, it produces a transcript, critiques and a DS-160-style review.",
        "It was built for international students who need to practise the rhythm of an interview before the real one.",
      ],
      repository: "https://github.com/preshack/mockdeu",
    },
    {
      id: "deferred",
      name: "Deferred API",
      desk: "Payments Desk",
      headline: "Payments that settle after the signal drops",
      description:
        "An offline-first payments engine that authorises transactions without a connection, then reconciles them with cryptographic proof when the device returns.",
      seoTitle: "Deferred API: Offline Payments",
      seoDescription:
        "Deferred API is Preshak Bhattarai's offline-first payments prototype, using FastAPI, Ed25519 signing and a reconciliation service to stop double-spending.",
      stack: "Python · FastAPI · PostgreSQL · Redis · RabbitMQ · PyNaCl",
      year: "2026",
      image: {
        src: "/images/deferred-cover.webp",
        alt: "Deferred API cover art of a market vendor taking a QR payment from a customer",
        caption:
          "Deferred API signs a payment offline, then reconciles it when the network returns.",
        width: 1672,
        height: 941,
      },
      details: [
        "Deferred API is an offline-first payments engine for places where connectivity is unreliable. Payments are authorised and signed on the device, then reconciled when it reconnects.",
        "The API uses Ed25519 signing, BIP-32 key derivation, Shamir secret sharing and an atomic global spend registry to prevent double-spending. FastAPI provides the HTTP surface, with PostgreSQL, Redis and RabbitMQ behind it.",
        "The repository includes Docker setup, load tests and a merchant point-of-sale demo. It is a hackathon prototype, not a production payment processor.",
      ],
      repository: "https://github.com/preshack/deferred",
    },
    {
      id: "workclock",
      name: "WorkClock",
      desk: "Labor Desk",
      headline: "A punch clock for the whole payroll week",
      description:
        "A self-hosted attendance and payroll system with a PIN clock-in kiosk, manager dashboard, overtime calculations and CSV or Excel exports.",
      seoTitle: "WorkClock: PIN Attendance and Payroll",
      seoDescription:
        "WorkClock is Preshak Bhattarai's self-hosted attendance system, pairing a PIN kiosk with Flask, PostgreSQL, Redis and scheduled payroll reports.",
      stack: "Python · Flask · PostgreSQL · Redis · Docker",
      year: "2026",
      image: {
        src: "/images/workclock-cover.webp",
        alt: "WorkClock cover art of a worker punching a time clock beside a shift ledger",
        caption:
          "WorkClock joins a PIN kiosk, a manager dashboard and a monthly payroll export.",
        width: 1672,
        height: 941,
      },
      details: [
        "WorkClock is a self-hosted attendance and payroll tool for small teams. Employees clock in and out with a four-digit PIN on a kiosk-style keypad; managers get live hours, overtime and payroll totals.",
        "Monthly reports run on a schedule and export to CSV or Excel. The four-container Docker stack keeps the web app, scheduler, PostgreSQL and Redis separate.",
        "The README documents employee PINs and default manager credentials for local evaluation; a real deployment needs its own secrets and SMTP settings.",
      ],
      repository: "https://github.com/preshack/ghantalekha",
      action: {
        label: "Visit the WorkClock app",
        url: "https://ghantalekha.vercel.app",
      },
    },
  ],
  experience: [
    {
      date: "Nov. 2026 – Present",
      dateTime: "2026-11",
      role: "Agentic AI and ML Fellow",
      organization: "Break Through Tech",
      detail:
        "Selected from 4,200+ applicants to build hands-on experience in machine learning and agentic AI systems.",
    },
    {
      date: "Feb. 2026 – Present",
      dateTime: "2026-02",
      role: "Undergraduate Research Assistant, Computer Vision and Biometrics",
      organization: "University of Wisconsin–Green Bay",
      detail:
        "Uses CNN liveness and spoofing detection in Python and OpenCV to reduce False Acceptance Rate, and adversarial-AI analysis to stress-test biometric standards.",
    },
    {
      date: "Sept. 2025 – Present",
      dateTime: "2025-09",
      role: "Founding Member",
      organization: "Google Developer Group on Campus, UW–Green Bay",
      detail: "Organizing team for the campus's first-ever hackathon.",
    },
    {
      date: "Aug. 2024 – Dec. 2025",
      dateTime: "2024-08",
      role: "Database Management Intern (Remote)",
      organization: "Spring Fall USA",
      detail:
        "Built a secure database for confidential international student records (SEVIS, visa data), with RBAC and data-security policies. Python validation pipelines cut manual verification time by 40%.",
    },
  ],
  education: [
    {
      year: "2029 (expected)",
      detail: "B.S. Computer Science, Cyber Security · UW–Green Bay · GPA 3.7",
    },
    {
      year: "Fellowship",
      detail: "Cornell Tech · Agentic AI and Machine Learning",
    },
    {
      year: "Credential",
      detail: "AWS Cloud Practitioner",
    },
  ],
  skills: [
    {
      name: "AI & Vision",
      tools:
        "PyTorch, Deep Learning, CNNs, U-Net, Computer Vision, OpenCV, LLMs, Agentic AI, MedGemma, OCR, Speech-to-Text",
    },
    {
      name: "Languages",
      tools: "Python, Java, TypeScript, SQL, Bash, C++",
    },
    {
      name: "Backend & Data",
      tools: "FastAPI, Fastify, PostgreSQL, REST, GraphQL, Streamlit",
    },
    {
      name: "Security & Cloud",
      tools:
        "RBAC, Vulnerability Assessment, Cryptography, AWS, GCP, Docker, Git, Linux, CI/CD",
    },
  ],
  seo: {
    title: "Preshak Bhattarai | Computer Vision & AI Security",
    description:
      "Preshak Bhattarai is a computer vision and security student at UW–Green Bay, Wisconsin, building PRAVAH, HealthBridge and biometric anti-spoofing systems.",
    socialImage: {
      src: "/images/preshak-social.jpg",
      alt: "Preshak Bhattarai's portfolio share card, pairing his portrait with a newspaper-style nameplate",
      width: 1200,
      height: 564,
    },
  },
};

// The printed intro and the live front page share the same featured story.
export const [featuredProject, ...otherProjects] = edition.projects;

// Keep the two-line headline and nameplate derived from the full name.
export const givenName = edition.name.split(" ")[0];
export const familyName = edition.name.split(" ").slice(1).join(" ");

export const frontPageDispatch = featuredProject.dispatch ?? {
  headline: featuredProject.headline,
  summary: featuredProject.description,
};

export function getProject(id: string) {
  return edition.projects.find((project) => project.id === id);
}
