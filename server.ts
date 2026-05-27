import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import db from "./server/database";

// Initialize Gemini API if key is available
let aiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini AI Client initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize Gemini AI client:", error);
  }
} else {
  console.log("No GEMINI_API_KEY found, AI integrations will use simulated responses.");
}

async function run() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- MOCK AUTHENTICATION API ---
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    if (username === "admin" && password === "admin123") {
      res.json({
        success: true,
        user: {
          username: "admin",
          email: "springnuel@gmail.com",
          role: "admin",
          token: "simulated-jwt-token-xyz-12345"
        }
      });
    } else {
      res.status(401).json({ success: false, message: "Invalid administrator credentials (use admin/admin123)" });
    }
  });

  // --- PROJECTS API ---
  app.get("/api/projects", (req, res) => {
    res.json(db.getProjects());
  });

  app.post("/api/projects", (req, res) => {
    const { title, description, longDescription, category, tags, githubUrl, demoUrl, image, author } = req.body;
    if (!title || !description || !category || !image) {
      return res.status(400).json({ error: "Missing required project fields" });
    }
    const project = db.addProject({
      title,
      description,
      longDescription,
      category,
      tags: tags || [],
      githubUrl,
      demoUrl,
      image,
      author: author || { name: "Community Architect", avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80", role: "Contributor" }
    });
    res.status(201).json(project);
  });

  app.post("/api/projects/like", (req, res) => {
    const { id } = req.body;
    const project = db.likeProject(id);
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  });

  app.delete("/api/projects/:id", (req, res) => {
    db.deleteProject(req.params.id);
    res.json({ success: true });
  });

  // --- JOBS BOARD API ---
  app.get("/api/jobs", (req, res) => {
    res.json(db.getJobs());
  });

  app.post("/api/jobs", (req, res) => {
    const { title, category, type, location, remote, salary, company, logo, description, requirements } = req.body;
    if (!title || !category || !type || !location || !salary || !company || !description) {
      return res.status(400).json({ error: "Missing required job listing fields" });
    }
    const job = db.addJob({
      title,
      category,
      type,
      location,
      remote: remote ?? true,
      salary,
      company,
      logo: logo || "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=100&q=80",
      description,
      requirements: requirements || []
    });
    res.status(201).json(job);
  });

  app.delete("/api/jobs/:id", (req, res) => {
    db.deleteJob(req.params.id);
    res.json({ success: true });
  });

  // --- JOB APPLICATIONS API (RECRUITMENT PORTAL) ---
  app.get("/api/applications", (req, res) => {
    res.json(db.getApplications());
  });

  app.post("/api/applications", (req, res) => {
    const { name, email, role, skills, portfolioUrl, githubUrl, experienceYears, pitch } = req.body;
    if (!name || !email || !role || !pitch) {
      return res.status(400).json({ error: "Missing required application parameters" });
    }
    const application = db.addApplication({
      name,
      email,
      role,
      skills: skills || [],
      portfolioUrl,
      githubUrl,
      experienceYears: Number(experienceYears) || 0,
      pitch
    });
    res.status(201).json(application);
  });

  app.put("/api/applications/:id", (req, res) => {
    const { status } = req.body;
    if (status !== "Approved" && status !== "Rejected") {
      return res.status(400).json({ error: "Status must be Approved or Rejected" });
    }
    const appRecord = db.updateApplicationStatus(req.params.id, status);
    if (!appRecord) return res.status(404).json({ error: "Application not found" });
    res.json(appRecord);
  });

  // --- FORUM POSTS API (COMMUNITY WITH AI ASSISTANT) ---
  app.get("/api/posts", (req, res) => {
    res.json(db.getPosts());
  });

  app.post("/api/posts", async (req, res) => {
    const { title, content, authorName, authorAvatar, authorRole, tags, askAI } = req.body;
    if (!title || !content || !authorName) {
      return res.status(400).json({ error: "Missing key post content parameters" });
    }

    // First insert the post
    const post = db.addPost({
      title,
      content,
      authorName,
      authorAvatar: authorAvatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
      authorRole: authorRole || "Community Member",
      tags: tags || []
    });

    // If "Ask AI Solutions" is checked, we query Gemini API!
    if (askAI || tags?.some((t: string) => t.toLowerCase() === "ai" || t.toLowerCase() === "architecture")) {
      let responseText = "";
      if (aiClient) {
        try {
          const prompt = `You are the CodeCraft AI Solutions Architect, an elite startup mentor & code-advisor. A developer has posted this in our workspace:
Title: "${title}"
Content: "${content}"

Analyze their question/topic. Write a response under 200 words. Provide highly professional, concise, startup-ready recommendations. Use pristine design-minded list points, and output concrete tips. Refrain from boilerplate greetings. Go straight to providing core architecture or system tips.`;

          const response = await aiClient.models.generateContent({
            model: "gemini-3.5-flash",
            contents: prompt,
            config: {
              temperature: 0.7,
              systemInstruction: "You are an elite, modern software architect and technical lead response bot representing CodeCraft. Express high intelligence, startup focus, and provide concrete bullet-point solutions."
            }
          });

          responseText = response.text || "";
        } catch (gem_err) {
          console.error("Gemini request failed:", gem_err);
          responseText = "Technical Lead response could not be loaded due to latency. Our engineers are reviewing your post!";
        }
      } else {
        // High quality static fallback response showing great startup expertise
        responseText = `CodeCraft AI Intelligence Layer:
• **Architecture Realignment**: Establish clear service separation. Isolate compute loops and delegate heavy visual state parsing directly to custom react hook controllers.
• **Database Efficiency**: Ensure appropriate indexing parameters are designated over dynamic schema criteria. Avoid generic collection scans.
• **Async Processing**: Offload high-volume telemetry notifications into background worker threads using bulletproof event streams to maintain crisp container UI latency metrics.`;
      }

      const updatedPost = db.updatePostAIInsights(post.id, responseText);
      return res.status(201).json(updatedPost || post);
    }

    res.status(201).json(post);
  });

  app.post("/api/posts/like", (req, res) => {
    const { id } = req.body;
    const post = db.likePost(id);
    if (!post) return res.status(404).json({ error: "Post item not found" });
    res.json(post);
  });

  // --- B2B INQUIRIES API (CONTACT PORTAL) ---
  app.get("/api/inquiries", (req, res) => {
    res.json(db.getInquiries());
  });

  app.post("/api/inquiries", (req, res) => {
    const { name, email, company, service, message } = req.body;
    if (!name || !email || !service || !message) {
      return res.status(400).json({ error: "Missing required inquiry content guidelines" });
    }
    const inquiry = db.addInquiry({
      name,
      email,
      company,
      service,
      message
    });
    res.status(201).json(inquiry);
  });

  app.put("/api/inquiries/:id", (req, res) => {
    const { status } = req.body;
    if (status !== "Reviewed" && status !== "Archived") {
      return res.status(400).json({ error: "Status must be Reviewed or Archived" });
    }
    const inq = db.updateInquiryStatus(req.params.id, status);
    if (!inq) return res.status(404).json({ error: "Inquiry not found" });
    res.json(inq);
  });

  // --- COMBINED STATISTICS API ---
  app.get("/api/stats", (req, res) => {
    res.json(db.getStats());
  });

  // --- EXPOSE VITE ENGINE DURING DEVELOP & STATIC FILES IN PRODUCTION ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware registered successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Serving static production files from ${distPath}`);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Fullstack Express workspace server running on port ${PORT}`);
  });
}

run().catch((err) => {
  console.error("Critical server bootstrap failure:", err);
});
