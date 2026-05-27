import fs from "fs";
import path from "path";
import { Project, Job, Application, ForumPost, Inquiry } from "../src/types";

const DB_FILE = path.join(process.cwd(), "db.json");

// Define Mock databases with high-quality tech seed data
const SEED_PROJECTS: Project[] = [
  {
    id: "proj_1",
    title: "ApexDesk - Decentralized Workspace",
    description: "A secure, peer-to-peer developer workspace enabling real-time workspace syncing, collaborative terminal, and cloud-hosted IDE sandboxing.",
    longDescription: "ApexDesk reimagines modern remote collaboration for developers. Built on peer-to-peer synchronization and secure sandboxed runtimes, it enables globally distributed teams to pair program with zero local setup. Features automatic git sync, collaborative terminals, secure environment key passing, and integrated chat. Optimized for high network latency and instant file updates.",
    category: "web",
    tags: ["React", "WebRTC", "Xterm.js", "TailwindCSS"],
    githubUrl: "https://github.com/codecraft-studio/apexdesk",
    demoUrl: "https://apexdesk.codecraft.run",
    image: "https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Marcus Chen",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      role: "Lead Platform Engineer"
    },
    metrics: { likes: 142, views: 560 }
  },
  {
    id: "proj_2",
    title: "Synthetix - AI Edge Engine",
    description: "An offline-first speech translation and LLM micro-service operating entirely at the consumer edge with local binary compilation.",
    longDescription: "Synthetix runs lightweight state-of-the-art AI models within the terminal or offline mobile containers. Using WebAssembly and optimized tensor compilers, developers can execute text-to-speech, sentiment mapping, and structural text classification directly on-device. No API keys, no telemetry leaks, and complete network independence for private enterprise workflows.",
    category: "ai",
    tags: ["WASM", "ONNX Runtime", "TypeScript", "Rust"],
    githubUrl: "https://github.com/codecraft-studio/synthetix",
    demoUrl: "https://synthetix.codecraft.run",
    image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Sonia Kowalski",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
      role: "Core AI Researcher"
    },
    metrics: { likes: 215, views: 980 }
  },
  {
    id: "proj_3",
    title: "HyperNode - Realtime Blockchain Indexer",
    description: "Ultra-fast indexer for EVM-compatible chains with customizable websocket event listeners and automated postgres syncing.",
    longDescription: "HyperNode resolves the complex overhead of tracing blockchain state parameters. By providing customized GraphQL schemas and websocket streams on top of low-level block triggers, dApp authors can receive targeted schema-updates in under 200ms. Tested up to 10k transactions per second with lightweight host resource usage.",
    category: "web",
    tags: ["Go", "GraphQL", "WebSockets", "Docker"],
    githubUrl: "https://github.com/codecraft-studio/hypernode",
    image: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Alex Rivera",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80",
      role: "Systems Architect"
    },
    metrics: { likes: 88, views: 320 }
  },
  {
    id: "proj_4",
    title: "AuraUI - Glassmorphic Spatial System",
    description: "An open-source design library optimized for vision-OS and high-fidelity browser canvas rendering utilizing hardware-accelerated shaders.",
    longDescription: "AuraUI bridges traditional flat visual layers and the emerging spatial web. Implementing customizable glass refraction, depth layering, lighting guides, and fluid spring transitions using pure CSS custom fields and WebGL. Package exports standard React visual tags integrated perfectly with Tailwind utility models.",
    category: "design",
    tags: ["Figma", "TailwindCSS", "WebGL", "Framer Motion"],
    githubUrl: "https://github.com/codecraft-studio/auraui",
    demoUrl: "https://auraui.codecraft.run",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Elena Rostova",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
      role: "Creative Director"
    },
    metrics: { likes: 189, views: 740 }
  }
];

const SEED_JOBS: Job[] = [
  {
    id: "job_1",
    title: "Senior Product & UI/UX Architect",
    category: "Design",
    type: "Full-Time",
    location: "London, UK",
    remote: true,
    salary: "$110k - $140k",
    company: "CodeCraft Labs",
    logo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=100&q=80",
    description: "We are seeking a senior designer who lives at the intersection of aesthetic brilliance and technical execution. You will establish design tokens and scale our glassmorphic component ecosystem.",
    requirements: [
      "5+ years of software design experience in professional tech startup contexts",
      "Mastery of Figma, interactive prototyping, and design tokens alignment",
      "Stellar understanding of modern frontend implementations (TailwindCSS, React)",
      "Portfolio showcasing sleek, modern SaaS apps and accessible typography models"
    ],
    postedAt: "2026-05-25"
  },
  {
    id: "job_2",
    title: "Core Infrastructure Engineer",
    category: "Backend",
    type: "Full-Time",
    location: "San Francisco, CA",
    remote: true,
    salary: "$130k - $170k",
    company: "CodeCraft Studios",
    logo: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=100&q=80",
    description: "Help build hyper-scalable platform indexers and server microstructures for deep developer coordination, sandbox environments, and real-time operations.",
    requirements: [
      "Exceptional proficiency in Node.js, TypeScript, and Go",
      "Experience with high-throughput WebSocket networks and event streams",
      "Deep understanding of database indexers (PostgreSQL, MongoDB or Redis)",
      "Strong focus on system security and robust automated container scaling"
    ],
    postedAt: "2026-05-26"
  },
  {
    id: "job_3",
    title: "Creative AI Solutions Developer",
    category: "AI/ML",
    type: "Contract",
    location: "New York, NY",
    remote: true,
    salary: "$90 - $120 / Hour",
    company: "CodeCraft Enterprise",
    logo: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=100&q=80",
    description: "Join us in deploying LLM solutions, multimodal pipelines (Gemini API integrations), search grounding indices, and visual model automations for enterprise clients.",
    requirements: [
      "Demonstrated ability to configure complex LLM agents, prompt environments, and retrieval frameworks",
      "Comfort with multi-shot token budgets and structured JSON schemas mapping",
      "Strong skills in TypeScript/Python and Node.js micro-services",
      "Open source contributions in AI wrappers or telemetry tools is a huge plus"
    ],
    postedAt: "2026-05-26"
  },
  {
    id: "job_4",
    title: "Frontend Engineering Intern",
    category: "Frontend",
    type: "Internship",
    location: "Berlin, DE",
    remote: true,
    salary: "$2.5k - $3.5k / Month",
    company: "CodeCraft Ecosystem",
    logo: "https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&w=100&q=80",
    description: "Learn and grow beside world-class architects. You'll work directly on our React + Tailwind web interfaces, build out client-side features, and refine layouts.",
    requirements: [
      "Solid foundations in HTML, CSS, JavaScript, and React basics",
      "Basic understanding of Tailwind CSS styling patterns",
      "Curious mindset, high eagerness to study developer tools, and solid communication",
      "Available for a 6-month continuous placement"
    ],
    postedAt: "2026-05-27"
  }
];

const SEED_POSTS: ForumPost[] = [
  {
    id: "post_1",
    title: "Best practices for token size management on model queries?",
    content: "When using Gemini API or custom multi-shot instructions, managing token bloat is essential. Does anyone have production insights on compiling system schemas or offloading static parameters into local pre-compilers? Also, does streaming (generateContentStream) noticeably improve perceived user latency in real-time widgets? Curious to hear standard architectures used at tech startups.",
    authorName: "Kaelen Mercer",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    authorRole: "Tech Lead",
    tags: ["GenerativeAI", "SystemLayout", "ServerPerf"],
    likes: 42,
    commentsCount: 2,
    aiInsights: "Managing token size and usage budgets is critical. To optimize token footprints:\n1. **Prefix static references**: Maintain static parameters safely inside localized memory state on your server.\n2. **Stream for UX**: Rely on `ai.models.generateContentStream` to stream chunks in real-time. This cuts perceived prompt blockages from 3+ seconds to under 200 milliseconds.\n3. **Structured Schemas**: Define rigorous `responseSchema` structures with explicit properties to restrict generic model verbiage.",
    createdAt: "2026-05-27T10:15:00Z"
  },
  {
    id: "post_2",
    title: "Why we migrated our component framework entirely to Tailwind V4",
    content: "Our design team recently fully ported AuraUI to Tailwind v4. The single-file CSS integration is incredibly slick—removing complex postcss layers makes deployment a breeze. Native `@theme` rules are clean, and Vite compilation speeds are noticeably higher. One minor challenge was managing fluid breakpoints across embedded system charts. How are others tackling responsive layout heights in sandboxed dynamic environments?",
    authorName: "Sarah Linde",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    authorRole: "Senior UI Architect",
    tags: ["Tailwind", "DesignLibrary", "Vite"],
    likes: 31,
    commentsCount: 1,
    createdAt: "2026-05-26T14:20:00Z"
  }
];

const SEED_APPLICATIONS: Application[] = [
  {
    id: "app_1",
    name: "Thomas Dubois",
    email: "thomas.dubois@devmail.com",
    role: "Core Infrastructure Engineer",
    skills: ["Node.js", "TypeScript", "WebSocket", "Docker", "MongoDB"],
    portfolioUrl: "https://thomasdubois.dev",
    githubUrl: "https://github.com/thomas-dubois",
    experienceYears: 6,
    pitch: "I thrive on low-level network tuning and setting up robust microservices. I have previously scaled indexers handling millions of events daily and want to push CodeCraft Indexer suite forward.",
    status: "Approved",
    createdAt: "2026-05-27T12:00:00Z"
  },
  {
    id: "app_2",
    name: "Clara Vance",
    email: "clara.v@designmesh.io",
    role: "Senior Product & UI/UX Architect",
    skills: ["Figma", "Design Tokens", "React", "Framer Motion"],
    portfolioUrl: "https://claraspace.design",
    experienceYears: 4,
    pitch: "I design software with architectural honesty. I avoid template generic cards and am passionate about delivering rich interactive kinetic motion transitions that reinforce user tasks.",
    status: "Pending",
    createdAt: "2026-05-27T15:30:00Z"
  }
];

const SEED_INQUIRIES: Inquiry[] = [
  {
    id: "inq_1",
    name: "Jennifer Sterling",
    email: "j.sterling@nexustech.org",
    company: "Nexus Technologies",
    service: "AI Solutions",
    message: "We need an integrated local-first AI speech conversion framework. Your Synthetix project aligns perfectly with our high privacy requirements. We are looking to contract CodeCraft to architect and scale this engine for our European teams.",
    status: "New",
    createdAt: "2026-05-27T09:00:00Z"
  }
];

export interface FullDatabase {
  projects: Project[];
  jobs: Job[];
  applications: Application[];
  posts: ForumPost[];
  inquiries: Inquiry[];
}

export class Database {
  private data: FullDatabase;

  constructor() {
    this.data = {
      projects: SEED_PROJECTS,
      jobs: SEED_JOBS,
      applications: SEED_APPLICATIONS,
      posts: SEED_POSTS,
      inquiries: SEED_INQUIRIES
    };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(fileContent);
        this.data = { ...this.data, ...parsed };
      }
    } catch (e) {
      console.error("Error loading mock database file:", e);
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (e) {
      console.error("Error saving mock database file:", e);
    }
  }

  // Projects CRUD
  getProjects() { return this.data.projects; }
  addProject(project: Omit<Project, "id" | "metrics">) {
    const newProject: Project = {
      ...project,
      id: "proj_" + Math.random().toString(36).substr(2, 9),
      metrics: { likes: 0, views: 0 }
    };
    this.data.projects.unshift(newProject);
    this.save();
    return newProject;
  }
  likeProject(id: string) {
    const project = this.data.projects.find(p => p.id === id);
    if (project) {
      project.metrics.likes += 1;
      this.save();
    }
    return project;
  }
  deleteProject(id: string) {
    this.data.projects = this.data.projects.filter(p => p.id !== id);
    this.save();
    return true;
  }

  // Jobs CRUD
  getJobs() { return this.data.jobs; }
  addJob(job: Omit<Job, "id" | "postedAt">) {
    const newJob: Job = {
      ...job,
      id: "job_" + Math.random().toString(36).substr(2, 9),
      postedAt: new Date().toISOString().split("T")[0]
    };
    this.data.jobs.unshift(newJob);
    this.save();
    return newJob;
  }
  deleteJob(id: string) {
    this.data.jobs = this.data.jobs.filter(j => j.id !== id);
    this.save();
    return true;
  }

  // Applications CRUD
  getApplications() { return this.data.applications; }
  addApplication(app: Omit<Application, "id" | "status" | "createdAt">) {
    const newApp: Application = {
      ...app,
      id: "app_" + Math.random().toString(36).substr(2, 9),
      status: "Pending",
      createdAt: new Date().toISOString()
    };
    this.data.applications.unshift(newApp);
    this.save();
    return newApp;
  }
  updateApplicationStatus(id: string, status: "Approved" | "Rejected") {
    const app = this.data.applications.find(a => a.id === id);
    if (app) {
      app.status = status;
      this.save();
    }
    return app;
  }

  // Forum Posts CRUD
  getPosts() { return this.data.posts; }
  addPost(post: Omit<ForumPost, "id" | "likes" | "commentsCount" | "createdAt">) {
    const newPost: ForumPost = {
      ...post,
      id: "post_" + Math.random().toString(36).substr(2, 9),
      likes: 0,
      commentsCount: 0,
      createdAt: new Date().toISOString()
    };
    this.data.posts.unshift(newPost);
    this.save();
    return newPost;
  }
  likePost(id: string) {
    const post = this.data.posts.find(p => p.id === id);
    if (post) {
      post.likes += 1;
      this.save();
    }
    return post;
  }
  updatePostAIInsights(id: string, insights: string) {
    const post = this.data.posts.find(p => p.id === id);
    if (post) {
      post.aiInsights = insights;
      this.save();
    }
    return post;
  }

  // Inquiries CRUD
  getInquiries() { return this.data.inquiries; }
  addInquiry(inquiry: Omit<Inquiry, "id" | "status" | "createdAt">) {
    const newInquiry: Inquiry = {
      ...inquiry,
      id: "inq_" + Math.random().toString(36).substr(2, 9),
      status: "New",
      createdAt: new Date().toISOString()
    };
    this.data.inquiries.unshift(newInquiry);
    this.save();
    return newInquiry;
  }
  updateInquiryStatus(id: string, status: "Reviewed" | "Archived") {
    const inq = this.data.inquiries.find(i => i.id === id);
    if (inq) {
      inq.status = status;
      this.save();
    }
    return inq;
  }

  // Get high-level database stats for the Premium Dashboard
  getStats() {
    return {
      projectsCount: this.data.projects.length,
      jobsCount: this.data.jobs.length,
      applicationsCount: this.data.applications.length,
      pendingApplications: this.data.applications.filter(a => a.status === "Pending").length,
      postsCount: this.data.posts.length,
      inquiriesCount: this.data.inquiries.length,
      totalViews: this.data.projects.reduce((sum, p) => sum + p.metrics.views, 0),
      totalLikes: this.data.projects.reduce((sum, p) => sum + p.metrics.likes, 0) + this.data.posts.reduce((sum, p) => sum + p.likes, 0)
    };
  }
}

export const db = new Database();
export default db;
export { SEED_PROJECTS, SEED_JOBS, SEED_POSTS, SEED_APPLICATIONS, SEED_INQUIRIES };
