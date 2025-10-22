const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const dotenv = require("dotenv");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");

dotenv.config();

const app = express();
const port = 4000;

// Validate required environment variables
const requiredEnvs = ["JWT_SECRET", "REFRESH_SECRET", "mongoose"];
const missing = requiredEnvs.filter((k) => !process.env[k]);
if (missing.length) {
  console.error("Missing required environment variables:", missing.join(", "));
  process.exit(1);
}

// Middleware
app.use(cors());
app.use(express.json());

// Serve static view files under /views
app.use('/views', express.static(path.join(__dirname, 'views')));
// Redirect legacy/plural path to actual file
app.get('/views/jobs.html', (req, res) => res.redirect('/views/job.html'));
// Redirect register path to index which contains the register form
app.get('/views/register.html', (req, res) => res.redirect('/views/index.html'));

// Serve frontend from 'public' folder
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);

// Optional: direct routes for nice URLs
app.get("/jobs", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "jobs.html"));
});
app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});
app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "register.html"));
});

// Root API endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Job Board API",
    status: "running",
    routes: {
      register: "/api/auth/register (POST)",
      login: "/api/auth/login (POST)",
      refresh: "/api/auth/token (POST)",
      logout: "/api/auth/logout (POST)",
      jobs: "/api/jobs (GET, POST)",
      job: "/api/jobs/:id (GET, PUT, DELETE)",
    },
  });
});

// MongoDB connection
mongoose
  .connect(process.env.mongoose, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ DB connected successfully"))
  .catch((err) => console.error("❌ DB connection error:", err));

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
