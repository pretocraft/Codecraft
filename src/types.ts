export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription?: string;
  category: "web" | "mobile" | "design" | "ai" | "branding";
  tags: string[];
  githubUrl?: string;
  demoUrl?: string;
  image: string;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  metrics: {
    likes: number;
    views: number;
  };
}

export interface Job {
  id: string;
  title: string;
  category: "Frontend" | "Backend" | "FullStack" | "Mobile" | "Design" | "AI/ML" | "Product";
  type: "Full-Time" | "Part-Time" | "Contract" | "Internship";
  location: string;
  remote: boolean;
  salary: string;
  company: string;
  logo: string;
  description: string;
  requirements: string[];
  postedAt: string;
}

export interface Application {
  id: string;
  name: string;
  email: string;
  role: string;
  skills: string[];
  portfolioUrl?: string;
  githubUrl?: string;
  experienceYears: number;
  pitch: string;
  status: "Pending" | "Approved" | "Rejected";
  createdAt: string;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  tags: string[];
  likes: number;
  commentsCount: number;
  aiInsights?: string;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  company?: string;
  service: string;
  message: string;
  status: "New" | "Reviewed" | "Archived";
  createdAt: string;
}

export interface User {
  username: string;
  email: string;
  role: "admin" | "member";
  token?: string;
}
