const express = require("express");
const Job = require("../models/Job");
const { authenticate } = require("../middleware/authmiddleware");

const router = express.Router();

// GET ALL JOBS (Public)
router.get("/", async (req, res) => {
  const jobs = await Job.find().sort({ createdAt: -1 });
  res.json(jobs);
});

// GET SINGLE JOB (Public)
router.get("/:id", async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found" });
  res.json(job);
});

// CREATE JOB (Protected)
router.post("/", authenticate, async (req, res) => {
  const { title, company, location, description } = req.body;
  if (!title || !company) return res.status(400).json({ message: "Missing fields" });

  const job = await Job.create({
    title, company, location, description, creatorId: req.user.id
  });
  res.status(201).json(job);
});

// UPDATE JOB (Protected + Owner)
router.put("/:id", authenticate, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (job.creatorId.toString() !== req.user.id) return res.status(403).json({ message: "Not authorized" });

  Object.assign(job, req.body, { updatedAt: new Date() });
  await job.save();
  res.json({ message: "Updated", job });
});

// DELETE JOB (Protected + Owner)
router.delete("/:id", authenticate, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: "Job not found" });
  if (job.creatorId.toString() !== req.user.id) return res.status(403).json({ message: "Not authorized" });

  await job.deleteOne();
  res.json({ message: "Deleted successfully" });
});

module.exports = router;
