/**
 * @license
 * CodeCraft Mongoose / MongoDB Database Models (Production Ready Setup)
 * This file is prepared for users who wish to deploy this platform to production
 * using a live MongoDB cluster. Simply install 'mongoose' and connect to your database.
 */

import { Schema, model } from "mongoose";

// --- PROJECT SCHEMA ---
const ProjectSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  longDescription: { type: String },
  category: { type: String, enum: ["web", "mobile", "design", "ai", "branding"], required: true },
  tags: [{ type: String }],
  githubUrl: { type: String },
  demoUrl: { type: String },
  image: { type: String, required: true },
  author: {
    name: { type: String, required: true },
    avatar: { type: String, required: true },
    role: { type: String, required: true }
  },
  metrics: {
    likes: { type: Number, default: 0 },
    views: { type: Number, default: 0 }
  }
}, { timestamps: true });

// --- JOB SCHEMA ---
const JobSchema = new Schema({
  title: { type: String, required: true },
  category: { type: String, enum: ["Frontend", "Backend", "FullStack", "Mobile", "Design", "AI/ML", "Product"], required: true },
  type: { type: String, enum: ["Full-Time", "Part-Time", "Contract", "Internship"], required: true },
  location: { type: String, required: true },
  remote: { type: Boolean, default: true },
  salary: { type: String, required: true },
  company: { type: String, required: true },
  logo: { type: String },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  postedAt: { type: Date, default: Date.now }
});

// --- RECRUITMENT APPLICATION SCHEMA ---
const ApplicationSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  role: { type: String, required: true },
  skills: [{ type: String }],
  portfolioUrl: { type: String },
  githubUrl: { type: String },
  experienceYears: { type: Number, required: true },
  pitch: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" }
}, { timestamps: true });

// --- FORUM POST SCHEMA ---
const ForumPostSchema = new Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  authorName: { type: String, required: true },
  authorAvatar: { type: String, required: true },
  authorRole: { type: String, required: true },
  tags: [{ type: String }],
  likes: { type: Number, default: 0 },
  commentsCount: { type: Number, default: 0 },
  aiInsights: { type: String }
}, { timestamps: true });

// --- B2B BUSINESS INQUIRY SCHEMA ---
const InquirySchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  company: { type: String },
  service: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ["New", "Reviewed", "Archived"], default: "New" }
}, { timestamps: true });

// Export compiling placeholders
export const MongoProject = model("Project", ProjectSchema);
export const MongoJob = model("Job", JobSchema);
export const MongoApplication = model("Application", ApplicationSchema);
export const MongoForumPost = model("ForumPost", ForumPostSchema);
export const MongoInquiry = model("Inquiry", InquirySchema);
