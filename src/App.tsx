import React, { useState, useEffect } from "react";
import {
  Terminal,
  Layers,
  Globe,
  Users,
  Award,
  Activity,
  Heart,
  Eye,
  BookOpen,
  Send,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  Briefcase,
  MapPin,
  Sparkles,
  Lock,
  MessageSquare,
  ArrowUpRight,
  Clock,
  Trash2,
  Inbox,
  AlertCircle,
  ExternalLink,
  PhoneCall,
  SlidersHorizontal,
  BriefcaseBusiness,
  PlusCircle,
  LogOut
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell
} from "recharts";
import { Project, Job, Application, ForumPost, Inquiry, User } from "./types";

export default function App() {
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<"ecosystem" | "projects" | "community" | "services" | "jobs" | "about" | "admin">("ecosystem");
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeJob, setActiveJob] = useState<Job | null>(null);
  const [showApplyModal, setShowApplyModal] = useState<boolean>(false);
  const [showAddProjectModal, setShowAddProjectModal] = useState<boolean>(false);
  const [notificationCount, setNotificationCount] = useState<number>(3);
  const [toasts, setToasts] = useState<{ id: string; text: string; type: "success" | "info" | "error" }[]>([]);

  // DB Sync States
  const [projects, setProjects] = useState<Project[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [stats, setStats] = useState<any>({
    projectsCount: 0, jobsCount: 0, applicationsCount: 0, pendingApplications: 0,
    postsCount: 0, inquiriesCount: 0, totalViews: 0, totalLikes: 0
  });
  const [loading, setLoading] = useState<boolean>(true);

  // Form States
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>("");
  const [adminPassword, setAdminPassword] = useState<string>("");
  const [loginError, setLoginError] = useState<string>("");

  // Search & Filters
  const [projectSearch, setProjectSearch] = useState<string>("");
  const [projectCategory, setProjectCategory] = useState<string>("all");
  const [jobSearch, setJobSearch] = useState<string>("");
  const [jobCategory, setJobCategory] = useState<string>("all");
  const [jobRemote, setJobRemote] = useState<boolean>(false);

  // Creation Submissions
  const [newPostTitle, setNewPostTitle] = useState<string>("");
  const [newPostContent, setNewPostContent] = useState<string>("");
  const [newPostAskAI, setNewPostAskAI] = useState<boolean>(false);
  const [newPostUser, setNewPostUser] = useState<string>("Anonymous Crafter");
  const [newPostTags, setNewPostTags] = useState<string>("WebRTC, System");

  const [newProjTitle, setNewProjTitle] = useState<string>("");
  const [newProjDesc, setNewProjDesc] = useState<string>("");
  const [newProjLong, setNewProjLong] = useState<string>("");
  const [newProjCat, setNewProjCat] = useState<"web" | "mobile" | "design" | "ai" | "branding">("web");
  const [newProjTags, setNewProjTags] = useState<string>("React, Tailwind, Node");
  const [newProjImage, setNewProjImage] = useState<string>("");
  const [newProjGit, setNewProjGit] = useState<string>("");
  const [newProjDemo, setNewProjDemo] = useState<string>("");

  const [inquiryName, setInquiryName] = useState<string>("");
  const [inquiryEmail, setInquiryEmail] = useState<string>("");
  const [inquiryCompany, setInquiryCompany] = useState<string>("");
  const [inquiryService, setInquiryService] = useState<string>("AI Solutions");
  const [inquiryMessage, setInquiryMessage] = useState<string>("");

  const [appCandidateName, setAppCandidateName] = useState<string>("");
  const [appCandidateEmail, setAppCandidateEmail] = useState<string>("");
  const [appCandidateSkills, setAppCandidateSkills] = useState<string>("");
  const [appCandidatePortfolio, setAppCandidatePortfolio] = useState<string>("");
  const [appCandidateGithub, setAppCandidateGithub] = useState<string>("");
  const [appCandidateExperience, setAppCandidateExperience] = useState<number>(2);
  const [appCandidatePitch, setAppCandidatePitch] = useState<string>("");

  // Alert Handler
  const showToast = (text: string, type: "success" | "info" | "error" = "success") => {
    const id = Math.random().toString();
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Sync API Operations
  const loadData = async () => {
    try {
      setLoading(true);
      const [resProj, resJobs, resPosts, resInquiries, resApps, resStats] = await Promise.all([
        fetch("/api/projects").then(r => r.json()),
        fetch("/api/jobs").then(r => r.json()),
        fetch("/api/posts").then(r => r.json()),
        fetch("/api/inquiries").then(r => r.json()),
        fetch("/api/applications").then(r => r.json()),
        fetch("/api/stats").then(r => r.json())
      ]);

      setProjects(resProj || []);
      setJobs(resJobs || []);
      setPosts(resPosts || []);
      setInquiries(resInquiries || []);
      setApplications(resApps || []);
      setStats(resStats || {
        projectsCount: 0, jobsCount: 0, applicationsCount: 0, pendingApplications: 0,
        postsCount: 0, inquiriesCount: 0, totalViews: 0, totalLikes: 0
      });
    } catch (e) {
      console.error("Error loaded from mock server node channels:", e);
      showToast("Node mock sync layer failure. Displaying static developer seed views.", "info");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Simulate initial system check
    const savedUser = sessionStorage.getItem("adminUser");
    if (savedUser) {
      setAdminUser(JSON.parse(savedUser));
    }
  }, []);

  // Post Submission handler
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle || !newPostContent) return showToast("Please complete post fields", "error");
    try {
      showToast("Delivering feed item...", "info");
      const savedUser = JSON.parse(sessionStorage.getItem("adminUser") || "{}");
      const postResponse = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newPostTitle,
          content: newPostContent,
          authorName: savedUser.username ? "Admin (" + savedUser.username + ")" : newPostUser,
          authorRole: savedUser.username ? "Lead Platform" : "Contributor",
          tags: newPostTags.split(",").map(t => t.trim()),
          askAI: newPostAskAI
        })
      });
      if (postResponse.ok) {
        showToast("Community feed successfully updated!");
        setNewPostTitle("");
        setNewPostContent("");
        setNewPostAskAI(false);
        loadData();
      }
    } catch (error) {
      showToast("Cannot connect to Express server API", "error");
    }
  };

  // Like Project handler
  const handleLikeProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch("/api/projects/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        showToast("Project contribution liked!");
        loadData();
      }
    } catch (e) {
      showToast("Could not record like parameters", "error");
    }
  };

  // Like Forum Post handler
  const handleLikePost = async (id: string) => {
    try {
      const res = await fetch("/api/posts/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        showToast("Post upvoted!");
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // B2B Service Estimate Inquiry
  const handleCreateInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName || !inquiryEmail || !inquiryMessage) {
      return showToast("Please fill in contact parameters.", "error");
    }
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inquiryName,
          email: inquiryEmail,
          company: inquiryCompany,
          service: inquiryService,
          message: inquiryMessage
        })
      });
      if (response.ok) {
        showToast("Inquiry submitted! CodeCraft will email you in under 2 hours.", "success");
        setInquiryName("");
        setInquiryEmail("");
        setInquiryCompany("");
        setInquiryMessage("");
        setNotificationCount(n => n + 1);
        loadData();
      }
    } catch {
      showToast("API synchronization failure.", "error");
    }
  };

  // Project submission
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjTitle || !newProjDesc) return showToast("Please input basic title and summaries", "error");
    const placeholderImages = [
      "https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80"
    ];
    const imageToUse = newProjImage || placeholderImages[Math.floor(Math.random() * placeholderImages.length)];
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newProjTitle,
          description: newProjDesc,
          longDescription: newProjLong || newProjDesc,
          category: newProjCat,
          tags: newProjTags.split(",").map(t => t.trim()),
          githubUrl: newProjGit || "https://github.com/codecraft-studio",
          demoUrl: newProjDemo || "https://codecraft.run",
          image: imageToUse,
          author: {
            name: "Community Crafter",
            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
            role: "Developer Member"
          }
        })
      });
      if (res.ok) {
        showToast("Thank you! Project submitted immediately.");
        setShowAddProjectModal(false);
        setNewProjTitle("");
        setNewProjDesc("");
        setNewProjLong("");
        setNewProjGit("");
        setNewProjDemo("");
        loadData();
      }
    } catch {
      showToast("Action rejected by host database", "error");
    }
  };

  // Job Application Submit
  const handleApplyJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appCandidateName || !appCandidateEmail || !appCandidatePitch) {
      return showToast("Please input candidate fields.", "error");
    }
    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: appCandidateName,
          email: appCandidateEmail,
          role: activeJob?.title || "Core Developer Staff",
          skills: appCandidateSkills.split(",").map(s => s.trim()).filter(Boolean),
          portfolioUrl: appCandidatePortfolio,
          githubUrl: appCandidateGithub,
          experienceYears: appCandidateExperience,
          pitch: appCandidatePitch
        })
      });
      if (response.ok) {
        showToast("Application compiled! CodeCraft Hiring Office notified.", "success");
        setShowApplyModal(false);
        setAppCandidateName("");
        setAppCandidateEmail("");
        setAppCandidateSkills("");
        setAppCandidatePortfolio("");
        setAppCandidateGithub("");
        setNotificationCount(n => n + 1);
        loadData();
      }
    } catch (e) {
      showToast("Unable to reach backend recruiter node", "error");
    }
  };

  // Admin login simulation
  const handleAdminVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: adminUsername, password: adminPassword })
      });
      const data = await res.json();
      if (data.success) {
        setAdminUser(data.user);
        sessionStorage.setItem("adminUser", JSON.stringify(data.user));
        showToast("Secure admin access key authorized", "success");
        setAdminUsername("");
        setAdminPassword("");
        setLoginError("");
      } else {
        setLoginError(data.message || "Invalid credentials");
      }
    } catch (err) {
      setLoginError("Offline mode: type 'admin' and 'admin123'");
      // Fallback
      if (adminUsername === "admin" && adminPassword === "admin123") {
        const fall = { username: "admin", email: "springnuel@gmail.com", role: "admin" as const };
        setAdminUser(fall);
        sessionStorage.setItem("adminUser", JSON.stringify(fall));
        setLoginError("");
      }
    }
  };

  // Admin Candidate approvals
  const handleActionApplication = async (id: string, status: "Approved" | "Rejected") => {
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showToast(`Candidate registered as ${status}!`);
        loadData();
      }
    } catch {
      showToast("Approval parameter error.", "error");
    }
  };

  // Admin Inquiry responses status change
  const handleActionInquiry = async (id: string, status: "Reviewed" | "Archived") => {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showToast(`B2B Inquiry status set to ${status}.`);
        loadData();
      }
    } catch {
      showToast("Error updating inquiry status", "error");
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project contribution?")) return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Project contribution deleted");
        loadData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdminLogout = () => {
    setAdminUser(null);
    sessionStorage.removeItem("adminUser");
    showToast("Admin logged out safely.", "info");
  };

  // Filter systems
  const filteredProjects = projects.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(projectSearch.toLowerCase()) || p.description.toLowerCase().includes(projectSearch.toLowerCase());
    const matchesCategory = projectCategory === "all" || p.category === projectCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredJobs = jobs.filter((j) => {
    const matchesSearch = j.title.toLowerCase().includes(jobSearch.toLowerCase()) || j.description.toLowerCase().includes(jobSearch.toLowerCase());
    const matchesCategory = jobCategory === "all" || j.category.toLowerCase() === jobCategory.toLowerCase();
    const matchesRemote = !jobRemote || j.remote;
    return matchesSearch && matchesCategory && matchesRemote;
  });

  // Recharts Data mapping
  const pieColors = ["#06b6d4", "#3b82f6", "#10b981", "#fb923c", "#a855f7"];
  const projectsData = [
    { name: "Web applications", value: projects.filter(p => p.category === "web").length || 2 },
    { name: "Mobile", value: projects.filter(p => p.category === "mobile").length || 1 },
    { name: "Interactive AI", value: projects.filter(p => p.category === "ai").length || 1 },
    { name: "Aesthetics", value: projects.filter(p => p.category === "design" || p.category === "branding").length || 1 },
  ];

  return (
    <div className="min-h-screen bg-[#050507] text-[#e0e0e6] font-sans relative antialiased flex flex-col justify-between overflow-x-hidden">
      {/* Background Neon Glowing circles matching Bento specification */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-500/10 blur-[130px] rounded-full animate-pulse-cyan pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Global Interactive Notification Toasts banner */}
      <div className="fixed bottom-6 right-6 z-50 space-y-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`p-4 rounded-xl border flex items-center gap-3 transition-all duration-300 transform scale-102 shadow-2xl ${
              t.type === "success"
                ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-200"
                : t.type === "error"
                ? "bg-rose-950/90 border-rose-500/50 text-rose-200"
                : "bg-cyan-950/90 border-cyan-500/50 text-cyan-200"
            }`}
          >
            <div className="w-2 h-2 rounded-full bg-current animate-ping"></div>
            <span className="text-sm font-medium">{t.text}</span>
          </div>
        ))}
      </div>

      {/* Top Header Navigation matching CodeCraft Bento Studio Spec */}
      <nav className="z-20 sticky top-0 flex items-center justify-between px-6 md:px-12 h-16 border-b border-white/5 bg-[#050507]/80 backdrop-blur-md">
        <div className="flex items-center gap-2 cursor-pointer" id="branding-logo" onClick={() => setActiveTab("ecosystem")}>
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <div className="w-4 h-4 border-2 border-white rounded-sm"></div>
          </div>
          <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
            CodeCraft
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-cyan-950 text-cyan-400 rounded-full border border-cyan-800/50 tracking-normal font-semibold">ECOSYSTEM</span>
          </span>
        </div>

        {/* Navigation Tabs Links */}
        <div className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm font-medium">
          <button
            id="tab-btn-ecosystem"
            onClick={() => setActiveTab("ecosystem")}
            className={`transition-all duration-200 py-2 border-b-2 ${activeTab === "ecosystem" ? "text-cyan-400 border-cyan-400" : "text-gray-400 hover:text-white border-transparent"}`}
          >
            Ecosystem
          </button>
          <button
            id="tab-btn-projects"
            onClick={() => setActiveTab("projects")}
            className={`transition-all duration-200 py-2 border-b-2 ${activeTab === "projects" ? "text-cyan-400 border-cyan-400" : "text-gray-400 hover:text-white border-transparent"}`}
          >
            Projects Sandbox
          </button>
          <button
            id="tab-btn-community"
            onClick={() => setActiveTab("community")}
            className={`transition-all duration-200 py-2 border-b-2 ${activeTab === "community" ? "text-cyan-400 border-cyan-400" : "text-gray-400 hover:text-white border-transparent"}`}
          >
            Forum {posts.length > 0 && <span className="bg-red-500/20 text-red-400 text-[10px] align-top rounded-full px-1.5 ml-1">{posts.length}</span>}
          </button>
          <button
            id="tab-btn-services"
            onClick={() => setActiveTab("services")}
            className={`transition-all duration-200 py-2 border-b-2 ${activeTab === "services" ? "text-cyan-400 border-cyan-400" : "text-gray-400 hover:text-white border-transparent"}`}
          >
            Services Studio
          </button>
          <button
            id="tab-btn-jobs"
            onClick={() => setActiveTab("jobs")}
            className={`transition-all duration-200 py-2 border-b-2 ${activeTab === "jobs" ? "text-cyan-400 border-cyan-400" : "text-gray-400 hover:text-white border-transparent"}`}
          >
            Careers Board
          </button>
          <button
            id="tab-btn-about"
            onClick={() => setActiveTab("about")}
            className={`transition-all duration-200 py-2 border-b-2 ${activeTab === "about" ? "text-cyan-400 border-cyan-400" : "text-gray-400 hover:text-white border-transparent"}`}
          >
            Roadmap
          </button>
          <button
            id="tab-btn-admin"
            onClick={() => setActiveTab("admin")}
            className={`p-1 px-2.5 rounded-lg text-xs font-mono font-bold tracking-wide flex items-center gap-1.5 transition-all ${
              activeTab === "admin"
                ? "bg-white text-black"
                : adminUser
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-800/30 font-medium"
                : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            {adminUser ? "Dashboard" : "Admin Key"}
          </button>
        </div>

        {/* Small Navigation helper for workspace responsiveness */}
        <div className="flex items-center gap-3">
          <div className="text-xs font-mono text-gray-500 hidden md:flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
            <span>24ms Ping</span>
          </div>

          <button
            onClick={() => setActiveTab("services")}
            className="px-4 py-1.5 bg-white text-black text-xs font-bold rounded-full hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-400/20 transition-all cursor-pointer whitespace-nowrap"
          >
            Hire Space Studio
          </button>
        </div>
      </nav>

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 md:px-8 py-8 z-10 transition-all duration-500">
        
        {/* VIEW 1: ECOSYSTEM BENTO GRID HOME PAGE */}
        {activeTab === "ecosystem" && (
          <div className="space-y-6" id="view-ecosystem">
            {/* Ambient status update bar */}
            <div className="bento-glass rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 border border-white/5">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                </span>
                <span className="text-xs font-mono text-gray-300">
                  CodeCraft Core System v4.1 initialized. Operational in European Central regions.
                </span>
              </div>
              <div className="flex gap-4 text-xs font-mono text-gray-400">
                <span>Projects Count: <strong className="text-cyan-400 font-bold font-mono">{stats.projectsCount || projects.length}</strong></span>
                <span>Active Jobs: <strong className="text-orange-400 font-bold font-mono">{stats.jobsCount || jobs.length}</strong></span>
                <span>Inquiries Inbox: <strong className="text-purple-400 font-bold font-mono">{stats.inquiriesCount || inquiries.length}</strong></span>
              </div>
            </div>

            {/* Premium Bento Grid Structure - Desktop-first precision resizing down beautifully */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Card A: Big High-Stature Hero Banner (col-span-8 Row-span-2 equivalent) */}
              <div className="md:col-span-8 bg-gradient-to-br from-white/8 to-transparent rounded-3xl p-8 border border-white/10 flex flex-col justify-between relative overflow-hidden min-h-[320px] shadow-xl group">
                <div className="absolute top-[-30%] right-[-10%] w-80 h-80 bg-cyan-500/10 blur-[90px] animate-pulse pointer-events-none"></div>
                <div className="absolute top-2 right-2 text-white/5 select-none font-black text-8xl leading-none">CRAFT</div>
                
                <div>
                  <span className="inline-block px-3 py-1 bg-cyan-500/10 text-cyan-400 text-[10px] font-mono tracking-widest uppercase rounded-full border border-cyan-800/40 mb-4">
                    Global Startup Ecosystem
                  </span>
                  <h1 className="text-3xl md:text-5xl font-extrabold tracking-tighter text-white mb-4 leading-tight">
                    Build. Connect. <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Innovate & Scale.</span>
                  </h1>
                  <p className="text-gray-400 max-w-xl text-sm md:text-base leading-relaxed mb-6">
                    A professional digital ecosystem and technical innovation hub matching stellar developers, designers, and artificial intelligence agents with global elite agencies.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 mt-auto">
                  <button
                    onClick={() => setActiveTab("community")}
                    className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold rounded-lg transition-all flex items-center gap-1.5"
                  >
                    Join Ecosystem Feed <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setActiveTab("projects")}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white text-xs font-bold rounded-lg border border-white/10 transition-all"
                  >
                    View Community Projects
                  </button>
                  <button
                    onClick={() => setActiveTab("services")}
                    className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-white text-xs font-bold rounded-lg transition-all"
                  >
                    Deploy Sandbox / Hire Us
                  </button>
                </div>
              </div>

              {/* Card B: Core Platform Health & Statistics Panel (col-span-4) */}
              <div className="md:col-span-4 bg-[#12121a]/95 rounded-3xl p-6 border border-white/10 flex flex-col justify-between overflow-hidden relative shadow-lg">
                <div className="absolute top-2 right-2 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">LIVE HUB</span>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-cyan-400 font-bold mb-3">System Health Metric</div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <span className="text-4xl font-mono text-white tracking-tighter">99.98<span className="text-sm text-gray-500 font-sans">%</span></span>
                      <span className="text-[10px] text-gray-400 font-sans pb-1">Uptime SLA Approved</span>
                    </div>
                    {/* Animated grid line mapping sparklines */}
                    <div className="h-16 flex items-end gap-1 px-1">
                      <div className="w-full h-[40%] bg-cyan-500/20 rounded-sm"></div>
                      <div className="w-full h-[60%] bg-cyan-500/20 rounded-sm"></div>
                      <div className="w-full h-[80%] bg-cyan-500/30 rounded-sm"></div>
                      <div className="w-full h-[50%] bg-cyan-500/20 rounded-sm"></div>
                      <div className="w-full h-[90%] bg-cyan-500/50 rounded-sm"></div>
                      <div className="w-full h-[100%] bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)] rounded-sm"></div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-2 gap-2 text-center text-xs font-mono">
                  <div className="bg-white/5 rounded-xl p-2.5">
                    <div className="text-gray-400">Total Likes</div>
                    <div className="text-white font-bold font-mono mt-1 text-sm">{stats.totalLikes || "342"}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-2.5">
                    <div className="text-gray-400">Views Index</div>
                    <div className="text-cyan-400 font-bold font-mono mt-1 text-sm">{stats.totalViews || "2,600"}</div>
                  </div>
                </div>
              </div>

              {/* Card C: Active Crafters Directory Box (col-span-3, dynamic indicators) */}
              <div className="md:col-span-3 bg-[#12121a]/90 rounded-3xl border border-white/10 p-6 flex flex-col min-h-[300px] shadow-lg">
                <h3 className="text-white font-bold text-sm mb-4 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
                  Active Sandbox Authors
                </h3>
                <div className="space-y-4 overflow-hidden flex-grow">
                  <div className="flex items-center gap-3 p-2.5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all">
                    <img
                      src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"
                      className="w-9 h-9 rounded-full border border-cyan-500/20 object-cover"
                      alt="Marcus"
                    />
                    <div className="overflow-hidden">
                      <div className="text-xs text-white font-semibold truncate">Marcus Chen</div>
                      <div className="text-[10px] text-gray-400 truncate">Lead Platform Engineer</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all">
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
                      className="w-9 h-9 rounded-full border border-pink-500/20 object-cover"
                      alt="Sonia"
                    />
                    <div className="overflow-hidden">
                      <div className="text-xs text-white font-semibold truncate">Sonia Kowalski</div>
                      <div className="text-[10px] text-gray-400 truncate">AI Core Researcher</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                      className="w-9 h-9 rounded-full border border-purple-500/20 object-cover"
                      alt="Clara"
                    />
                    <div className="overflow-hidden">
                      <div className="text-xs text-white font-semibold truncate">Clara Vance</div>
                      <div className="text-[10px] text-gray-400 truncate">Senior UI/UX Architect</div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-white/5">
                  <div className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mb-1">Total Members</div>
                  <div className="text-2xl font-bold text-white tracking-tight">12,482</div>
                </div>
              </div>

              {/* Card D: Featured Community Initiative Bento Frame (col-span-6) */}
              <div className="md:col-span-6 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-6 flex flex-col justify-between min-h-[300px] shadow-lg transition-all hover:border-white/20">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest font-mono">Top Community Project</div>
                    <h4 className="text-xl md:text-2xl font-bold text-white mt-1">ApexDesk Realtime Sandbox</h4>
                  </div>
                  <span className="px-2.5 py-1 bg-cyan-500/10 text-cyan-400 text-[9px] font-mono rounded border border-cyan-500/20">OPEN SOURCE</span>
                </div>

                <div className="my-2 bg-black/40 rounded-2xl p-4 border border-white/5">
                  <p className="text-xs text-gray-400 leading-relaxed font-mono">
                    "Built secure Node.js sandboxes via collaborative client WebRTC channels. Syncs filesystem variables instantly in the browser environment."
                  </p>
                </div>

                <div className="flex-grow grid grid-cols-2 gap-3 my-2">
                  <div className="rounded-xl bg-gradient-to-br from-cyan-950/30 to-black/30 border border-cyan-900/40 p-3 text-center flex flex-col justify-center">
                    <div className="text-xl font-bold text-white">2.4k</div>
                    <div className="text-[10px] text-gray-400">GitHub Stars Archive</div>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-blue-950/30 to-black/30 border border-blue-900/40 p-3 text-center flex flex-col justify-center">
                    <div className="text-xl font-bold text-white">142</div>
                    <div className="text-[10px] text-gray-400">Contributors Signed</div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <span className="px-2 py-0.5 bg-white/5 text-[9px] text-[#e0e0e6] rounded border border-white/10">React 19</span>
                    <span className="px-2 py-0.5 bg-white/5 text-[9px] text-[#e0e0e6] rounded border border-white/10">Tailwind v4</span>
                    <span className="px-2 py-0.5 bg-white/5 text-[9px] text-[#e0e0e6] rounded border border-white/10">WebRTC API</span>
                  </div>
                  <button
                    onClick={() => setActiveTab("projects")}
                    className="text-xs text-cyan-400 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    Load Gallery
                  </button>
                </div>
              </div>

              {/* Card E: Corporate Agency "Hire the Studio" (col-span-3) */}
              <div className="md:col-span-3 bg-[#12121a]/95 rounded-3xl border border-white/10 p-6 flex flex-col justify-between text-center min-h-[300px] shadow-lg relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[50px] pointer-events-none"></div>
                <div className="w-11 h-11 bg-white rounded-full flex items-center justify-center mx-auto mt-2 shadow-lg shadow-white/20 transition-transform group-hover:scale-110">
                  <BriefcaseBusiness className="w-5 h-5 text-black" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white mb-2">Hire CodeCraft Studio</div>
                  <p className="text-xs text-gray-400 leading-relaxed px-1">
                    B2B execution for Web Dev, Custom AI Models, UX Systems, and corporate digital transformations.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("services")}
                  className="w-full py-2 bg-white hover:bg-cyan-400 hover:text-black text-black text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
                >
                  Configure Enterprise Inquiry
                </button>
              </div>

              {/* Card F: Job Board Careers Pointer (col-span-3) */}
              <div
                onClick={() => setActiveTab("jobs")}
                className="md:col-span-3 bg-[#12121a] hover:bg-white/5 rounded-3xl border border-white/10 p-6 flex flex-col justify-between items-center text-center cursor-pointer transition-all shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></span>
                  <span className="text-[10px] text-orange-400 font-mono font-bold tracking-widest uppercase">HIRING NOW</span>
                </div>
                <div>
                  <div className="text-2xl font-mono text-white font-bold my-1">42 Open</div>
                  <div className="text-xs text-gray-400">Collaborator Positions & Internships</div>
                </div>
                <div className="text-[10px] text-cyan-400 underline underline-offset-4 font-mono">Apply in Recruitment Portal</div>
              </div>

              {/* Card G: Communal timeline & newsletter preview bar (col-span-9) */}
              <div className="md:col-span-9 bg-[#12121a] rounded-3xl border border-white/10 p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full border-2 border-[#12121a] bg-cyan-700 font-bold text-[9px] flex items-center justify-center text-white">JD</div>
                  <div className="w-8 h-8 rounded-full border-2 border-[#12121a] bg-blue-700 font-bold text-[9px] flex items-center justify-center text-white">SK</div>
                  <div className="w-8 h-8 rounded-full border-2 border-[#12121a] bg-indigo-700 font-bold text-[9px] flex items-center justify-center text-white">ML</div>
                  <div className="w-8 h-8 rounded-full border-2 border-[#12121a] bg-cyan-600 font-mono text-[9px] font-bold flex items-center justify-center text-white">+12k</div>
                </div>

                <div className="text-center md:text-left">
                  <div className="text-xs text-white font-bold">Fastest growing innovator collective.</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">We maintain strict quality alignment. No AI-Slop. Just pristine craft engineering.</div>
                </div>

                <button
                  onClick={() => setActiveTab("community")}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold hover:bg-white/10 text-white cursor-pointer"
                >
                  Enter Workspace Feed
                </button>
              </div>

            </div>

            {/* Testimonials Frame */}
            <div className="mt-12 bg-white/5 rounded-3xl p-8 border border-white/10">
              <div className="text-cyan-400 text-xs font-bold font-mono tracking-widest uppercase text-center mb-6">WHAT THE CRITICS SAY</div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="p-5 bg-[#050507]/60 rounded-2xl border border-white/5">
                  <p className="text-xs text-gray-400 italic mb-4">"CodeCraft has bridged the design gaps between our AI research teams and front-end interface architects. The standard of visual and technical craft here is peerless."</p>
                  <div className="text-xs font-bold text-white">— Julian Vance, VP of Eng, Nexus Corp</div>
                </div>
                <div className="p-5 bg-[#050507]/60 rounded-2xl border border-white/5">
                  <p className="text-xs text-gray-400 italic mb-4">"The local WASM compiler we requested via the Studio saved us over 80k in monthly tensor host bills. Elite developer community."</p>
                  <div className="text-xs font-bold text-white">— Dr. Alisa Weber, CoreAI Labs</div>
                </div>
                <div className="p-5 bg-[#050507]/60 rounded-2xl border border-white/5">
                  <p className="text-xs text-gray-400 italic mb-4">"Their glassmorphic spatial design token library has redefined how our virtual reality applications are compiled inside the browser. Outstanding speed!"</p>
                  <div className="text-xs font-bold text-white">— Kenji Sato, Spatial Softworks</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: PORTFOLIO SHOWCASE */}
        {activeTab === "projects" && (
          <div className="space-y-6" id="view-projects">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                  <Layers className="text-cyan-400 w-8 h-8" />
                  Community Sandbox Showcase
                </h2>
                <p className="text-gray-400 text-sm mt-1">
                  Explore custom platform modules, design tokens, decentralized nodes, and WASM runtimes built in our studio rooms.
                </p>
              </div>
              <button
                onClick={() => setShowAddProjectModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-cyan-900/10 cursor-pointer"
              >
                <Plus className="w-4 h-4 hover:rotate-90 transition-transform" /> Submit Project Listing
              </button>
            </div>

            {/* Filter controls */}
            <div className="bg-[#12121a] p-4 rounded-2xl border border-white/10 flex flex-col md:flex-row items-center gap-4">
              <div className="relative flex-grow w-full">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search sandbox projects and stacks..."
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  className="w-full bg-[#050507] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-cyan-400 text-white font-mono"
                />
              </div>

              {/* Categorization chips */}
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                {["all", "web", "mobile", "ai", "design", "branding"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setProjectCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize font-mono transition-all cursor-pointer ${
                      projectCategory === cat
                        ? "bg-cyan-500 text-black shadow-md shadow-cyan-500/20"
                        : "bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Loading Indicator */}
            {loading ? (
              <div className="py-20 text-center space-y-3">
                <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs text-gray-400 font-mono">Syncing CodeCraft active repos...</p>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="bento-glass text-center py-16 rounded-3xl border border-white/10 font-mono">
                <AlertCircle className="w-10 h-10 text-orange-400 mx-auto mb-3" />
                <p className="text-sm font-semibold text-white">No active repos matched filtering parameters.</p>
                <button onClick={() => { setProjectCategory("all"); setProjectSearch(""); }} className="text-xs text-cyan-400 underline mt-2 hover:text-cyan-300">
                  Reset Search Settings
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((proj) => (
                  <div
                    key={proj.id}
                    onClick={() => setActiveProject(proj)}
                    className="group bg-[#111118] rounded-2xl overflow-hidden border border-white/10 flex flex-col justify-between hover:border-cyan-500/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-950/20 cursor-pointer"
                  >
                    <div className="relative h-44 overflow-hidden bg-black flex items-center justify-center">
                      <img
                        src={proj.image}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        alt={proj.title}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"></div>
                      <span className="absolute bottom-3 left-3 px-2 py-0.5 bg-black/80 backdrop-blur text-cyan-400 text-[10px] font-mono rounded uppercase font-bold tracking-wider">
                        {proj.category}
                      </span>
                    </div>

                    <div className="p-5 flex-grow">
                      <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors truncate">{proj.title}</h3>
                      <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">{proj.description}</p>
                      
                      <div className="flex flex-wrap gap-1 mt-3">
                        {proj.tags.slice(0, 3).map((t, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-white/5 text-[9px] text-[#e0e0e6] rounded font-mono">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="px-5 py-4 bg-white/5 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
                      <div className="flex items-center gap-2">
                        <img src={proj.author.avatar} className="w-5 h-5 rounded-full object-cover border border-white/10" alt={proj.author.name} />
                        <span className="font-medium truncate max-w-[100px] text-white">{proj.author.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => handleLikeProject(proj.id, e)}
                          className="flex items-center gap-1 hover:text-cyan-400 transition-all cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 fill-cyan-500/10 text-cyan-500" />
                          <span>{proj.metrics.likes}</span>
                        </button>
                        <span className="flex items-center gap-1 font-mono">
                          <Eye className="w-3.5 h-3.5 text-gray-500" />
                          <span>{proj.metrics.views || 410}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: COMMUNITY FEED SECTION WITH AI INSIGHTS */}
        {activeTab === "community" && (
          <div className="space-y-6" id="view-community">
            <div className="bento-glass-accent rounded-3xl p-6 border border-white/10 relative overflow-hidden">
              <div className="absolute top-[-40px] right-[-40px] w-40 h-40 bg-purple-500/10 blur-[50px] pointer-events-none"></div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white flex items-center gap-2">
                <MessageSquare className="text-cyan-400 w-8 h-8" />
                CodeCraft Intelligence Forum Feed
              </h2>
              <p className="text-xs text-gray-400 mt-1 max-w-xl">
                Discuss system layouts, network benchmarks, micro-services, and digital designs. Toggle **"Ask AI Solutions Architect"** to stream highly professional engineering evaluations on-demand.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Write/Publish Panel */}
              <div className="lg:col-span-5 bg-[#12121a] p-6 rounded-3xl border border-white/10 space-y-4">
                <h3 className="font-bold text-white text-sm flex items-center gap-1">
                  <PlusCircle className="text-cyan-400 w-4 h-4" /> Share Community Topic
                </h3>
                
                <form onSubmit={handleCreatePost} className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase tracking-wider">Your Member Pseudonym</label>
                    <input
                      type="text"
                      value={newPostUser}
                      onChange={(e) => setNewPostUser(e.target.value)}
                      placeholder="e.g., Ada Hacker, Bob Designer"
                      className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase tracking-wider">Topic/Post Title</label>
                    <input
                      type="text"
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                      placeholder="e.g. Speed optimizations on WASM caches"
                      className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase tracking-wider">Post Body / Question</label>
                    <textarea
                      rows={4}
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder="Write your tech or layout query..."
                      className="w-full bg-[#050507] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400 font-sans"
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase tracking-wider">Tags (comma separated)</label>
                    <input
                      type="text"
                      value={newPostTags}
                      onChange={(e) => setNewPostTags(e.target.value)}
                      placeholder="Node, Performance, UI"
                      className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:outline-none"
                    />
                  </div>

                  <div className="bg-cyan-950/20 rounded-xl p-3 border border-cyan-800/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                      <div>
                        <div className="text-xs text-cyan-300 font-semibold">Ask CodeCraft AI</div>
                        <div className="text-[10px] text-cyan-400/70">Invokes Gemini API response!</div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPostAskAI}
                        onChange={(e) => setNewPostAskAI(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-bold text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-opacity hover:opacity-90"
                  >
                    <Send className="w-3 h-3 text-black" /> Publish Community Post
                  </button>
                </form>
              </div>

              {/* Feed List Output */}
              <div className="lg:col-span-7 space-y-4">
                {posts.map((post) => (
                  <div key={post.id} className="bg-[#12121a]/95 rounded-3xl border border-white/10 p-6 space-y-4 hover:border-white/20 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      {/* Author */}
                      <div className="flex items-center gap-2.5">
                        <img src={post.authorAvatar} className="w-8 h-8 rounded-full border border-white/5 object-cover" alt="Avatar" />
                        <div>
                          <div className="text-xs text-white font-bold">{post.authorName}</div>
                          <div className="text-[9px] text-gray-500 font-mono uppercase">{post.authorRole}</div>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono text-gray-500">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-white hover:text-cyan-400 transition-colors">{post.title}</h4>
                      <p className="text-xs text-gray-300 mt-2 font-sans whitespace-pre-line leading-relaxed">{post.content}</p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {post.tags.map((t, i) => (
                        <span key={i} className="px-2 py-0.5 bg-cyan-950/40 text-cyan-400 text-[9px] rounded font-mono border border-cyan-950">
                          #{t}
                        </span>
                      ))}
                    </div>

                    {/* AI Insights block if AI assisted */}
                    {post.aiInsights && (
                      <div className="bg-cyan-950/20 rounded-2xl p-4 border border-cyan-500/10 space-y-2">
                        <div className="text-[10px] text-cyan-400 uppercase font-mono tracking-widest font-bold flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          CodeCraft AI Solutions Architect Advice
                        </div>
                        <p className="text-xs text-gray-300 italic whitespace-pre-line leading-relaxed font-mono">
                          {post.aiInsights}
                        </p>
                      </div>
                    )}

                    <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs text-gray-500">
                      <button
                        onClick={() => handleLikePost(post.id)}
                        className="inline-flex items-center gap-1.5 hover:text-cyan-400 transition-all text-gray-400 cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-cyan-500/5 text-cyan-500 hover:scale-110 transition-transform" />
                        <span>{post.likes} Upvotes</span>
                      </button>
                      <span className="font-mono text-[10px]">Reference: #{post.id}</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}

        {/* VIEW 4: SERVICES STUDIO PAGE */}
        {activeTab === "services" && (
          <div className="space-y-8" id="view-services">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 text-[10px] font-mono tracking-widest uppercase rounded-full border border-cyan-800/40">
                CodeCraft Space Studios
              </span>
              <h2 className="text-3xl font-extrabold text-white tracking-tight">Enterprise Delivery & Design Solutions</h2>
              <p className="text-gray-400 text-xs">
                Leverage our startup talent to scale your technical systems. We build clean, high-performance, containerized platforms.
              </p>
            </div>

            {/* Services catalog */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { title: "Custom Web Engines", desc: "Decentralized workspaces, high-speed sockets, React/Next.js and Tailwind structures optimized for instant HMR compile metrics.", icon: "🌐" },
                { title: "Mobile App Development", desc: "Cross-platform high-fidelity applications with smooth responsive touch points, native background tasks orchestration, and sqlite logic.", icon: "📱" },
                { title: "UI/UX Space Design", desc: "Advanced glassmorphic tokens, hardware accelerated shaders, customized spatial maps interfaces, and beautiful typography.", icon: "📐" },
                { title: "Aura Branding & Visual", desc: "Complete startup identities, logo compiles, custom SVG vector designs, and premium digital presentations.", icon: "💎" },
                { title: "Process Automation Pipelines", desc: "GitHub actions scripting, container scalability (Docker, Cloud Run), and background telemetry sync layers.", icon: "⚙️" },
                { title: "AI Integration Pipelines", desc: "Gemini SDK configurations, search grounding databases, vector search patterns, and custom token-saving offline edge WASM compiles.", icon: "🤖" }
              ].map((serv, i) => (
                <div key={i} className="bento-glass rounded-3xl p-6 border border-white/5 hover:border-cyan-500/30 transition-all select-none group">
                  <div className="text-3xl mb-3 group-hover:scale-110 transition-transform inline-block">{serv.icon}</div>
                  <h4 className="text-white font-bold text-base mb-2">{serv.title}</h4>
                  <p className="text-xs text-gray-400 leading-relaxed">{serv.desc}</p>
                </div>
              ))}
            </div>

            {/* Business inquiry generator and contact page combined */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#12121a] rounded-3xl p-8 border border-white/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 blur-[80px] pointer-events-none"></div>
              
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-1.5">
                    <PhoneCall className="w-5 h-5 text-cyan-400" /> Start B2B Project Inquiry
                  </h3>
                  <p className="text-xs text-gray-400 mt-2">
                    Submit your corporate request. Our platform engineers will construct a complete project proposal in under 2 hours.
                  </p>
                </div>

                <div className="space-y-4 text-xs font-mono text-gray-400">
                  <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3 border border-white/5">
                    <span className="text-lg">📧</span>
                    <div>
                      <div className="text-white font-sans font-bold">Studio Office</div>
                      <div>springnuel@gmail.com</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3 border border-white/5">
                    <span className="text-lg">📱</span>
                    <div>
                      <div className="text-white font-sans font-bold">WhatsApp Direct Link</div>
                      <a href="https://wa.me/447700900077" target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline">
                        +44 7700 900077 (Secured Business WhatsApp)
                      </a>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3 border border-white/5">
                    <span className="text-lg">📍</span>
                    <div>
                      <div className="text-white font-sans font-bold">HQ Studio Coords</div>
                      <div>London, EC2A 2BB, UK</div>
                    </div>
                  </div>
                </div>

                {/* Google Maps Styled Placeholder */}
                <div className="h-32 rounded-2xl border border-white/5 relative overflow-hidden bg-zinc-950 flex items-center justify-center">
                  <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80')" }}></div>
                  <div className="z-10 text-center px-4">
                    <div className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest font-bold">Interactive HQ Map</div>
                    <div className="text-[10px] text-gray-400 mt-1">London Innovation Studio Center (Google Platform ground maps)</div>
                  </div>
                </div>
              </div>

              {/* Inquiry form */}
              <div className="lg:col-span-7">
                <form onSubmit={handleCreateInquiry} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Full Name</label>
                      <input
                        type="text"
                        value={inquiryName}
                        onChange={(e) => setInquiryName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Business Email</label>
                      <input
                        type="email"
                        value={inquiryEmail}
                        onChange={(e) => setInquiryEmail(e.target.value)}
                        placeholder="john@corporation.com"
                        className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Company (Optional)</label>
                      <input
                        type="text"
                        value={inquiryCompany}
                        onChange={(e) => setInquiryCompany(e.target.value)}
                        placeholder="Nexus Corp"
                        className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Target Service Studio</label>
                      <select
                        value={inquiryService}
                        onChange={(e) => setInquiryService(e.target.value)}
                        className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                      >
                        <option value="AI Solutions">Custom AI Solutions Pipelines</option>
                        <option value="Web Development">Full Web Environments</option>
                        <option value="Mobile App Development">Mobile App Development</option>
                        <option value="UI/UX Design">Aesthetic UI/UX Design System</option>
                        <option value="Automation Service">Automation & Scaling</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Inquiry Description</label>
                    <textarea
                      rows={4}
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      placeholder="Type details about your project scope, target architecture constraints, or estimated timeline budgets..."
                      className="w-full bg-[#050507] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400 font-sans"
                      required
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 font-bold text-xs rounded-xl text-black hover:opacity-90 transition-all cursor-pointer shadow-lg shadow-cyan-950/40"
                  >
                    Send B2B Studio Inquiry
                  </button>
                </form>
              </div>

            </div>
          </div>
        )}

        {/* VIEW 5: JOBS BOARD / RECRUITMENT PORTAL */}
        {activeTab === "jobs" && (
          <div className="space-y-6" id="view-jobs">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                <Briefcase className="text-cyan-400 w-8 h-8" />
                CodeCraft Recruitment Portal
              </h2>
              <p className="text-gray-400 text-sm mt-1">
                Apply for professional engineering placements, design studio apprenticeships, or contractor terms. Complete skills compilation dynamically.
              </p>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Active Open Placements", val: filteredJobs.length || "4" },
                { label: "Remote Locations Operative", val: "100% Fully Remote" },
                { label: "Contract Placement Terms", val: "Custom Hour rates" },
                { label: "Pending Applications Hub", val: stats.pendingApplications || "1" }
              ].map((c, i) => (
                <div key={i} className="bento-glass p-4 rounded-2xl border border-white/5 text-center">
                  <span className="text-gray-400 text-[10px] uppercase block tracking-wider font-mono">{c.label}</span>
                  <span className="text-lg font-mono text-white font-bold mt-1 block">{c.val}</span>
                </div>
              ))}
            </div>

            {/* Careers Filtering controls */}
            <div className="bg-[#12121a] p-4 rounded-3xl border border-white/10 flex flex-col md:flex-row gap-4 items-center">
              <div className="relative flex-grow w-full">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search placement jobs titles..."
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  className="w-full bg-[#050507] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>

              <div className="flex items-center gap-4 w-full md:w-auto self-stretch">
                <select
                  value={jobCategory}
                  onChange={(e) => setJobCategory(e.target.value)}
                  className="bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="all">All Placement Categories</option>
                  <option value="design">Design Studio Architect</option>
                  <option value="backend">Infrastructure & System</option>
                  <option value="ai/ml">AI Engineering Solutions</option>
                  <option value="frontend">Frontend & Spatial UI</option>
                </select>

                <label className="flex items-center gap-2 text-xs text-gray-400 font-mono whitespace-nowrap cursor-pointer">
                  <input
                    type="checkbox"
                    checked={jobRemote}
                    onChange={(e) => setJobRemote(e.target.checked)}
                    className="rounded border-white/10 bg-[#050507] text-cyan-500 pointer-events-auto"
                  />
                  <span>Remote Only</span>
                </label>
              </div>
            </div>

            {/* Careers Board layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Job Listings Loop */}
              <div className="lg:col-span-7 space-y-4">
                {filteredJobs.length === 0 ? (
                  <div className="text-center py-16 bg-white/5 border border-white/10 rounded-3xl font-mono">No active jobs fit your filters.</div>
                ) : (
                  filteredJobs.map((j) => (
                    <div
                      key={j.id}
                      onClick={() => setActiveJob(j)}
                      className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex gap-4 ${
                        activeJob?.id === j.id
                          ? "bg-gradient-to-br from-cyan-950/40 to-black/40 border-cyan-500/50 shadow-lg shadow-cyan-950/20"
                          : "bg-[#12121a] border-white/10 hover:border-white/20 hover:bg-white/5"
                      }`}
                    >
                      <img src={j.logo} className="w-12 h-12 rounded-xl object-cover border border-white/15 bg-black" alt={j.company} />
                      <div className="flex-grow space-y-1 overflow-hidden">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-bold text-white truncate text-sm md:text-base leading-snug">{j.title}</h4>
                          <span className="text-[10px] text-gray-500 shrink-0 font-mono">Posted {j.postedAt}</span>
                        </div>
                        <div className="text-xs text-gray-400 font-medium">{j.company}</div>
                        <div className="flex flex-wrap gap-2 pt-1.5 text-[10px] text-gray-400 font-mono">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {j.location}</span>
                          <span>•</span>
                          <span className="text-cyan-400">{j.salary}</span>
                          <span>•</span>
                          <span className="px-1.5 py-0.2 bg-white/5 rounded text-[9px] uppercase font-bold tracking-tight">{j.type}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Job description detail drawer preview */}
              <div className="lg:col-span-5 bg-[#12121a] p-6 rounded-3xl border border-white/10 min-h-[300px]">
                {activeJob ? (
                  <div className="space-y-5">
                    <div className="border-b border-white/5 pb-4 space-y-2">
                      <span className="px-2.5 py-1 bg-cyan-950 text-cyan-400 border border-cyan-800/40 rounded text-[9px] font-mono tracking-widest font-bold uppercase">
                        PLACEMENT ID: {activeJob.id}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-1.5">{activeJob.title}</h3>
                      <div className="text-xs text-cyan-400 font-semibold">{activeJob.company}</div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h4 className="text-[10px] text-gray-400 font-mono uppercase tracking-wider mb-1">Placement Description</h4>
                        <p className="text-xs text-gray-300 leading-relaxed font-sans">{activeJob.description}</p>
                      </div>

                      <div>
                        <h4 className="text-[10px] text-gray-400 font-mono uppercase tracking-wider mb-2">Requirements / Core Skill alignment</h4>
                        <ul className="space-y-2.5">
                          {activeJob.requirements.map((req, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-xs text-gray-300 font-sans leading-snug">
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-1.5"></span>
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/5">
                      <button
                        onClick={() => setShowApplyModal(true)}
                        className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 font-bold text-xs rounded-xl text-black shadow-lg hover:opacity-90 transition-all cursor-pointer"
                      >
                        Apply for {activeJob.title} Placement
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-16">
                    <Briefcase className="w-10 h-10 text-gray-600 animate-pulse" />
                    <div>
                      <h4 className="text-sm font-bold text-white">Select a Positioning Placement</h4>
                      <p className="text-xs text-gray-500 max-w-xs mt-1">Click any recruitment item in the list to reveal requirements, salary variables, and open application portals.</p>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* VIEW 6: ABOUT & ROADMAP */}
        {activeTab === "about" && (
          <div className="space-y-8" id="view-about">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 text-[10px] font-mono tracking-widest uppercase rounded-full border border-cyan-800/40">
                CodeCraft Core Mission
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-white">Architecture & Platform Design</h2>
              <p className="text-xs text-gray-400">
                We design environments for technical creatives. High-perf container execution, fast load SLAs, premium typography, and Zero AI Slop.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div className="bento-glass rounded-3xl p-6 md:p-8 space-y-4">
                <h3 className="text-xl font-bold text-white">Our Shared Vision</h3>
                <p className="text-xs text-gray-300 leading-relaxed font-sans">
                  The modular software architecture movement demands strict layout separation, high technical standards, and optimized compile speeds. 
                  Traditional portals encourage generic over-generated template layouts. CodeCraft stands for literal architectural honesty. We establish component consistency and transparent developer interactions.
                </p>
                <div className="space-y-2 text-xs text-cyan-400 font-mono">
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-400" /> Complete client-side state predictability</div>
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-400" /> Express backend API syncing</div>
                  <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-cyan-400" /> Integrated Gemini API solution helpers</div>
                </div>
              </div>

              <div className="bg-[#12121a] rounded-3xl p-6 md:p-8 space-y-4 border border-white/5">
                <h3 className="text-xl font-bold text-white">Why Join CodeCraft?</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-white">1. Real Projects Sandbox</h4>
                    <p className="text-xs text-gray-400 mt-1">Publish and index actual project assets immediately into our collaborative list. Let other experts audit your WebRTC or WASM pipelines.</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">2. B2B Project Allocations</h4>
                    <p className="text-xs text-gray-400 mt-1">We bridge registered talent directly with premium inquiries. No middleman broker taxes, just raw creative execution.</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">3. Intelligent Integration</h4>
                    <p className="text-xs text-gray-400 mt-1">Take advantage of on-demand AI systems using models without leaks, allowing high intelligence output on private forums.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Linear Roadmap Timeline Section */}
            <div className="bento-glass rounded-3xl p-8 border border-white/10 space-y-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Clock className="text-cyan-400 w-5 h-5 animate-pulse" /> CodeCraft Release Roadmap
              </h3>
              
              <div className="relative border-l border-white/10 ml-4 pl-6 space-y-8">
                {[
                  { q: "Q1 2026 - Initial Launch", desc: "Release of CodeCraft main portal and mock JSON DB sync engines. Establishing client layers, responsive Bento styling, and core API setups.", stat: "COMPLETED" },
                  { q: "Q2 2026 - AI Integration Layer", desc: "Deploy server-side Google GenAI handlers linking `/api/posts` queries with Gemini 3.5 Flash models. Implement interactive B2B inquiry tracking trackers.", stat: "LIVE IN PREVIEW" },
                  { q: "Q3 2026 - Indexer Scaling & Sandboxes", desc: "Introduce container isolation sandbox runtimes and real-time multiplayer pair coding terminal sync models directly over standard WebRTC streams.", stat: "DEVELOPING" },
                  { q: "Q4 2026 - CodeCraft Tokenized Studios", desc: "Allow decentralized talent matching, contract escrow frameworks, and global programmatic invoicing modules.", stat: "COMING SOON" }
                ].map((item, idx) => (
                  <div key={idx} className="relative">
                    <span className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-4 border-[#050507] ${idx === 1 ? "bg-cyan-400 animate-ping" : idx === 0 ? "bg-emerald-500" : "bg-gray-700"}`}></span>
                    <div>
                      <div className="flex items-center gap-3">
                        <h4 className="font-bold text-white text-sm">{item.q}</h4>
                        <span className={`px-2 py-0.2 text-[8px] font-mono tracking-widest rounded ${idx === 0 ? "bg-emerald-500/20 text-emerald-400" : idx === 1 ? "bg-cyan-500/20 text-cyan-400 font-bold" : "bg-white/5 text-gray-500"}`}>
                          {item.stat}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1.5 leading-relaxed max-w-2xl">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 7: ADMINISTRATOR CONTROL DASHBOARD */}
        {activeTab === "admin" && (
          <div className="space-y-6" id="view-admin">
            {!adminUser ? (
              // Login form
              <div className="max-w-md mx-auto bento-glass p-8 rounded-3xl border border-white/10 space-y-4 my-10 relative">
                <div className="absolute top-2 right-2 flex gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
                </div>
                
                <div className="text-center space-y-2">
                  <div className="w-10 h-10 bg-cyan-500/15 rounded-xl flex items-center justify-center mx-auto text-cyan-400 font-bold font-mono">🔑</div>
                  <h3 className="text-lg font-bold text-white">Administrator Secure Portal</h3>
                  <p className="text-[11px] text-gray-400 font-mono">Credentials: Use <strong className="text-cyan-400">admin</strong> / <strong className="text-cyan-400">admin123</strong> to authenticate.</p>
                </div>

                {loginError && (
                  <div className="p-3 bg-red-950/40 rounded-xl border border-red-900 text-red-400 text-xs text-center font-mono">
                    {loginError}
                  </div>
                )}

                <form onSubmit={handleAdminVerify} className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Username</label>
                    <input
                      type="text"
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                      placeholder="admin"
                      className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Password</label>
                    <input
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-[#e0e0e6] text-black hover:bg-cyan-500 hover:text-black font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Authenticate Secure Connection
                  </button>
                </form>
              </div>
            ) : (
              // Authorized Dashboard
              <div className="space-y-6">
                <div className="bento-glass rounded-3xl p-6 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-cyan-400 font-mono font-bold uppercase tracking-widest">Active session: {adminUser.email}</div>
                    <h2 className="text-2xl font-black text-white mt-1">CodeCraft Systems Command Console</h2>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={loadData}
                      className="px-4 py-1.5 bg-white/5 border border-white/10 rounded-xl text-xs font-mono text-white hover:bg-white/10 cursor-pointer"
                    >
                      Force Load Synced Data
                    </button>
                    <button
                      onClick={handleAdminLogout}
                      className="px-4 py-1.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs hover:bg-red-500/20 flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Close session
                    </button>
                  </div>
                </div>

                {/* Dashboard stats layout */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
                  <div className="bg-[#12121a] p-4 rounded-2xl border border-white/5 space-y-1">
                    <div className="text-gray-400">Database Projects</div>
                    <div className="text-2xl font-bold text-white">{stats.projectsCount || projects.length} Indexed</div>
                  </div>
                  <div className="bg-[#12121a] p-4 rounded-2xl border border-white/5 space-y-1">
                    <div className="text-gray-400">Total B2B Inquiries</div>
                    <div className="text-2xl font-bold text-cyan-400">{stats.inquiriesCount || inquiries.length} Registered</div>
                  </div>
                  <div className="bg-[#12121a] p-4 rounded-2xl border border-white/5 space-y-1">
                    <div className="text-gray-400">Recruitment Proposals</div>
                    <div className="text-2xl font-bold text-purple-400">{stats.applicationsCount || applications.length} Candidate entries</div>
                  </div>
                  <div className="bg-[#12121a] p-4 rounded-2xl border border-white/5 space-y-1">
                    <div className="text-gray-400">Pending Approvals</div>
                    <div className="text-2xl font-bold text-yellow-500">{stats.pendingApplications || applications.filter(a => a.status === "Pending").length} Action needed</div>
                  </div>
                </div>

                {/* VISUAL ANALYTICS CHARTS PANEL */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  
                  {/* Chart 1: Project Views and metrics curves (AreaChart) */}
                  <div className="md:col-span-8 bg-[#12121a] rounded-3xl p-6 border border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-white text-sm">System Database Engagement (Project Engagement Indexes)</h3>
                      <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest font-semibold">WEEKLY TRAFFIC</span>
                    </div>

                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={projects.map((p, i) => ({
                            name: p.title.substring(0, 10) + "...",
                            likes: p.metrics.likes * 5,
                            views: p.metrics.views || (i + 1) * 120
                          }))}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <XAxis dataKey="name" stroke="#52525b" fontSize={10} fontFamily="monospace" />
                          <YAxis stroke="#52525b" fontSize={10} fontFamily="monospace" />
                          <Tooltip contentStyle={{ backgroundColor: "#12121a", borderColor: "rgba(255,255,255,0.1)", color: "#e0e0e6" }} />
                          <Area type="monotone" dataKey="views" stroke="#06b6d4" fillOpacity={1} fill="url(#viewsGrad)" strokeWidth={2} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Chart 2: Category distribution breakdown (PieChart) */}
                  <div className="md:col-span-4 bg-[#12121a] rounded-3xl p-6 border border-white/10 space-y-4">
                    <h3 className="font-bold text-white text-sm">Category Portfolio Makeup</h3>
                    
                    <div className="h-44 flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={projectsData}>
                          <XAxis dataKey="name" stroke="#52525b" fontSize={10} />
                          <Tooltip contentStyle={{ backgroundColor: "#111", border: "1.5px solid #222" }} />
                          <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                            {projectsData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    {/* legend labels */}
                    <div className="text-[10px] font-mono grid grid-cols-2 gap-2 text-gray-400">
                      {projectsData.map((d, index) => (
                        <div key={index} className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: pieColors[index % pieColors.length] }}></span>
                          <span className="truncate">{d.name}: {d.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* TABBED INBOXES PANEL */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Candidates Inbox */}
                  <div className="lg:col-span-6 bg-[#12121a] p-6 rounded-3xl border border-white/10 space-y-4">
                    <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                      <Users className="w-4.5 h-4.5 text-cyan-400" /> recruitment Candidates Manager ({applications.length})
                    </h3>

                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                      {applications.length === 0 ? (
                        <div className="text-center text-xs text-gray-500 py-10 font-mono">No placement applications entered.</div>
                      ) : (
                        applications.map((app) => (
                          <div key={app.id} className="p-4 bg-[#050507] rounded-xl border border-white/5 space-y-3 text-xs">
                            <div className="flex items-start justify-between gap-1">
                              <div>
                                <div className="text-white font-bold">{app.name}</div>
                                <div className="text-gray-400 mt-0.5">{app.email}</div>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider ${
                                app.status === "Approved"
                                  ? "bg-emerald-500/20 text-emerald-400"
                                  : app.status === "Rejected"
                                  ? "bg-rose-500/20 text-red-500"
                                  : "bg-yellow-500/10 text-yellow-500"
                              }`}>
                                {app.status}
                              </span>
                            </div>

                            <div className="space-y-1 text-[11px] font-mono">
                              <div><strong>Placement Role:</strong> <span className="text-cyan-400">{app.role}</span></div>
                              <div><strong>Experience:</strong> {app.experienceYears} Years track</div>
                              {app.skills.length > 0 && (
                                <div><strong>Skills:</strong> {app.skills.join(", ")}</div>
                              )}
                              {app.portfolioUrl && (
                                <div>
                                  <strong>Links:</strong>{" "}
                                  <a href={app.portfolioUrl} target="_blank" rel="noreferrer" className="text-blue-400 underline inline-flex items-center gap-0.5">
                                    portfolio <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                </div>
                              )}
                            </div>

                            <div className="bg-white/5 rounded-lg p-2.5 text-[11px] font-sans leading-relaxed text-gray-300">
                              "{app.pitch}"
                            </div>

                            {app.status === "Pending" && (
                              <div className="pt-2 flex gap-2">
                                <button
                                  onClick={() => handleActionApplication(app.id, "Approved")}
                                  className="flex-1 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black text-[10px] font-bold rounded-lg cursor-pointer"
                                >
                                  Approve Candidate
                                </button>
                                <button
                                  onClick={() => handleActionApplication(app.id, "Rejected")}
                                  className="flex-1 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-red-400 text-[10px] font-bold rounded-lg border border-red-900/40 cursor-pointer"
                                >
                                  Decline Application
                                </button>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* B2B Inquiries Inbox */}
                  <div className="lg:col-span-6 bg-[#12121a] p-6 rounded-3xl border border-white/10 space-y-4">
                    <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                      <Inbox className="w-4.5 h-4.5 text-cyan-400" /> B2B Corporate Project Proposals ({inquiries.length})
                    </h3>

                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                      {inquiries.length === 0 ? (
                        <div className="text-center text-xs text-gray-500 py-10 font-mono">Inquiry inbox currently clear.</div>
                      ) : (
                        inquiries.map((inq) => (
                          <div key={inq.id} className="p-4 bg-[#050507] rounded-xl border border-white/5 space-y-3 text-xs">
                            <div className="flex items-start justify-between gap-1">
                              <div>
                                <div className="text-white font-bold">{inq.name}</div>
                                <div className="text-gray-400 mt-0.5 font-mono">{inq.company ? inq.company + " | " + inq.email : inq.email}</div>
                              </div>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-widest ${
                                inq.status === "New" ? "bg-cyan-500/10 text-cyan-400" : "bg-white/5 text-gray-500"
                              }`}>
                                {inq.status}
                              </span>
                            </div>

                            <div>
                              <div><strong>Service requested:</strong> <span className="text-cyan-400 uppercase font-mono">{inq.service}</span></div>
                            </div>

                            <p className="bg-white/5 p-2.5 rounded-lg text-gray-300 font-sans text-[11px] leading-relaxed">
                              "{inq.message}"
                            </p>

                            <div className="pt-2 flex flex-wrap gap-2 text-[10px] font-mono">
                              <a
                                href={`mailto:${inq.email}`}
                                className="px-3 py-1 bg-white/5 hover:bg-white/10 text-white rounded border border-white/10 inline-flex items-center gap-0.5"
                              >
                                Email respond
                              </a>
                              <a
                                href={`https://wa.me/447700900077`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-1 bg-emerald-950 text-emerald-400 rounded border border-emerald-900 inline-flex items-center gap-0.5"
                              >
                                WhatsApp reply
                              </a>
                              {inq.status === "New" && (
                                <button
                                  onClick={() => handleActionInquiry(inq.id, "Reviewed")}
                                  className="px-3 py-1 bg-cyan-950 text-cyan-400 rounded border border-cyan-900 cursor-pointer ml-auto"
                                >
                                  Mark Reviewed
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

                {/* Sandbox project entries deletion lists */}
                <div className="bento-glass rounded-3xl p-6 border border-white/10 space-y-4">
                  <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                    <Trash2 className="text-red-400 w-4 h-4" /> Manage Project Listings Assets
                  </h3>
                  <div className="divide-y divide-white/5">
                    {projects.map((p) => (
                      <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-white font-bold">{p.title}</span>{" "}
                          <span className="text-gray-500 font-mono ml-2">[{p.category}] by {p.author.name}</span>
                        </div>
                        <button
                          onClick={() => handleDeleteProject(p.id)}
                          className="px-2.5 py-1 bg-rose-500/10 text-red-400 border border-rose-950 hover:bg-rose-500/20 text-[10px] rounded transition-all cursor-pointer"
                        >
                          Remove Asset
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

      </main>

      {/* FOOTER - CodeCraft Collective Spec */}
      <footer className="z-10 px-6 md:px-12 py-8 bg-[#050507] border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
        <div className="flex flex-wrap gap-6 text-gray-500">
          <span className="uppercase tracking-widest text-[9px] font-mono">© 2026 CodeCraft collective hub</span>
          <span className="hover:text-white transition-colors cursor-pointer">Security SLAs</span>
          <span className="hover:text-white transition-colors cursor-pointer">Local WASM compilers</span>
          <span className="hover:text-white transition-colors cursor-pointer" onClick={() => setActiveTab("about")}>Roadmap Hub</span>
        </div>
        
        <div className="flex gap-4 items-center">
          <button
            onClick={() => setActiveTab("admin")}
            className="text-[10px] text-gray-500 hover:text-cyan-400 font-mono flex items-center gap-1"
          >
            <Lock className="w-3 h-3" /> System Gate
          </button>
          
          <div className="flex gap-3">
            <span className="w-5 h-5 opacity-40 hover:opacity-100 transition-opacity cursor-pointer">🐦</span>
            <span className="w-5 h-5 opacity-40 hover:opacity-100 transition-opacity cursor-pointer">👾</span>
          </div>
        </div>
      </footer>

      {/* MODAL 1: PROJECT DETAILS CARD */}
      {activeProject && (
        <div className="fixed inset-0 z-50 bg-[#050507]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12121a] rounded-3xl max-w-2xl w-full border border-white/10 overflow-hidden relative shadow-2xl animate-float">
            
            <div className="relative h-60 bg-black">
              <img src={activeProject.image} className="w-full h-full object-cover" alt={activeProject.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#12121a] via-[#12121a]/30 to-transparent"></div>
              <button
                onClick={() => setActiveProject(null)}
                className="absolute top-4 right-4 bg-black/70 hover:bg-black text-white rounded-full p-2 border border-white/10 transition-all cursor-pointer"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-6">
                <span className="px-2.5 py-0.5 bg-black/80 text-cyan-400 text-[10px] uppercase font-mono rounded tracking-wider border border-white/10">
                  {activeProject.category}
                </span>
                <h3 className="text-2xl font-black text-white mt-2 tracking-tight">{activeProject.title}</h3>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-5 text-sm">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <img src={activeProject.author.avatar} className="w-9 h-9 rounded-full object-cover border border-white/10" alt="Author" />
                  <div>
                    <div className="text-xs text-white font-bold">{activeProject.author.name}</div>
                    <div className="text-[10px] text-gray-500 font-mono uppercase">{activeProject.author.role}</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono text-gray-400">
                  <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-cyan-400" /> {activeProject.metrics.likes} likes</span>
                  <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5 text-gray-500" /> {activeProject.metrics.views || 410} views</span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] text-gray-400 font-mono uppercase tracking-wider mb-1">Functional Outline</h4>
                <p className="text-gray-300 leading-relaxed text-xs md:text-sm whitespace-pre-line font-sans">
                  {activeProject.longDescription || activeProject.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 py-2">
                {activeProject.tags.map((t, i) => (
                  <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded-xl text-xs font-mono text-[#e0e0e6]">
                    #{t}
                  </span>
                ))}
              </div>

              <div className="pt-4 border-t border-white/5 flex gap-3 text-xs">
                {activeProject.githubUrl && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-center font-bold tracking-tight inline-block"
                  >
                    View Source Repo
                  </a>
                )}
                {activeProject.demoUrl && (
                  <a
                    href={activeProject.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-black rounded-xl text-center font-bold tracking-tight inline-block hover:opacity-90 transition-opacity"
                  >
                    Launch Live Sandbox
                  </a>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: WRITE / SUBMIT GENERAL PROJECT FORM */}
      {showAddProjectModal && (
        <div className="fixed inset-0 z-50 bg-[#050507]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12121a] rounded-3xl max-w-lg w-full border border-white/10 p-6 md:p-8 space-y-4 relative shadow-2xl">
            <button
              onClick={() => setShowAddProjectModal(false)}
              className="absolute top-4 right-4 bg-white/5 hover:bg-white/10 text-white rounded-full p-2 transition-all cursor-pointer"
            >
              ✕
            </button>
            <div className="border-b border-white/5 pb-3">
              <h3 className="text-lg font-bold text-white">Index Project in Community Sandbox</h3>
              <p className="text-xs text-gray-400 mt-1">Add your repo metrics instantly into the collective database.</p>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Project Title</label>
                <input
                  type="text"
                  value={newProjTitle}
                  onChange={(e) => setNewProjTitle(e.target.value)}
                  placeholder="e.g. Aura Spatial Shader"
                  className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Aesthetic Category</label>
                  <select
                    value={newProjCat}
                    onChange={(e) => setNewProjCat(e.target.value as any)}
                    className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="web">Web Application</option>
                    <option value="mobile">Mobile Application</option>
                    <option value="ai">AI / Models Framework</option>
                    <option value="design">UI/UX Spatial Design</option>
                    <option value="branding">Studio Branding</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Stack Tags (comma separated)</label>
                  <input
                    type="text"
                    value={newProjTags}
                    onChange={(e) => setNewProjTags(e.target.value)}
                    placeholder="React, WASM, WebGL"
                    className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Quick summary</label>
                <input
                  type="text"
                  value={newProjDesc}
                  onChange={(e) => setNewProjDesc(e.target.value)}
                  placeholder="One sentence description explaining core functional task..."
                  className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Detailed Roadmap Specification (Markdown option)</label>
                <textarea
                  rows={3}
                  value={newProjLong}
                  onChange={(e) => setNewProjLong(e.target.value)}
                  placeholder="Explain background telemetry logic, caching benchmarks, or visual shader integrations..."
                  className="w-full bg-[#050507] border border-white/10 rounded-xl p-3 text-white focus:outline-none font-sans"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">GitHub Repository URL</label>
                  <input
                    type="url"
                    value={newProjGit}
                    onChange={(e) => setNewProjGit(e.target.value)}
                    placeholder="https://github.com/you/repo"
                    className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Interactive Demo URL</label>
                  <input
                    type="url"
                    value={newProjDemo}
                    onChange={(e) => setNewProjDemo(e.target.value)}
                    placeholder="https://app.co"
                    className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Landscape Promo Image URL (Optional)</label>
                <input
                  type="text"
                  value={newProjImage}
                  onChange={(e) => setNewProjImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-1.5 text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-600 font-bold text-xs rounded-xl text-black uppercase cursor-pointer transition-all hover:opacity-95"
              >
                Compile and Publish Repo
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CANDIDATE RECRUITMENT APPLY SYSTEM */}
      {showApplyModal && activeJob && (
        <div className="fixed inset-0 z-50 bg-[#050507]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12121a] rounded-3xl max-w-lg w-full border border-white/10 p-6 md:p-8 space-y-4 relative shadow-2xl">
            <button
              onClick={() => setShowApplyModal(false)}
              className="absolute top-4 right-4 bg-white/5 hover:bg-white/10 text-white rounded-full p-2 transition-all cursor-pointer"
            >
              ✕
            </button>
            <div className="border-b border-white/5 pb-3">
              <span className="text-[9px] text-cyan-400 uppercase font-mono tracking-widest font-bold">RECRUITMENT WIZARD</span>
              <h3 className="text-lg font-bold text-white mt-1">Apply: {activeJob.title}</h3>
              <p className="text-xs text-gray-400 font-semibold">{activeJob.company} placements</p>
            </div>

            <form onSubmit={handleApplyJob} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Candidate Name</label>
                  <input
                    type="text"
                    value={appCandidateName}
                    onChange={(e) => setAppCandidateName(e.target.value)}
                    placeholder="Grace Hopper"
                    className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Contact Email</label>
                  <input
                    type="email"
                    value={appCandidateEmail}
                    onChange={(e) => setAppCandidateEmail(e.target.value)}
                    placeholder="grace@hopper.org"
                    className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Target placement role</label>
                  <input
                    type="text"
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-gray-400 outline-none select-none font-medium"
                    value={activeJob.title}
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Years Technical Experience</label>
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={appCandidateExperience}
                    onChange={(e) => setAppCandidateExperience(Number(e.target.value))}
                    className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Skill Tags (comma separated list)</label>
                <input
                  type="text"
                  value={appCandidateSkills}
                  onChange={(e) => setAppCandidateSkills(e.target.value)}
                  placeholder="TypeScript, Node.js, Next.js, Docker"
                  className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white font-mono focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Portfolio / Website Link</label>
                  <input
                    type="url"
                    value={appCandidatePortfolio}
                    onChange={(e) => setAppCandidatePortfolio(e.target.value)}
                    placeholder="https://grace.dev"
                    className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">GitHub Username URL</label>
                  <input
                    type="url"
                    value={appCandidateGithub}
                    onChange={(e) => setAppCandidateGithub(e.target.value)}
                    placeholder="https://github.com/grace"
                    className="w-full bg-[#050507] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-gray-400 font-mono mb-1 uppercase">Why are you a fit for CodeCraft? (Pitch)</label>
                <textarea
                  rows={4}
                  value={appCandidatePitch}
                  onChange={(e) => setAppCandidatePitch(e.target.value)}
                  placeholder="Express your alignment with architectural elegance, component safety, or WASM tensor compilers..."
                  className="w-full bg-[#050507] border border-white/10 rounded-xl p-3 text-white focus:outline-none font-sans"
                  required
                ></textarea>
              </div>

              <div className="bg-white/5 rounded-xl p-3 text-[10px] text-gray-400 border border-white/5 font-mono">
                ℹ️ Once submitted, the placement candidate state updates instantly on our Admin Approval Panel in real-time.
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 font-bold text-xs rounded-xl text-black hover:opacity-90 cursor-pointer"
              >
                Index Candidate Application
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
