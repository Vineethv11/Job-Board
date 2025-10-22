const express=require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const tokens = require("../data/refreshTokens");
const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const missing = [];
    if (!name) missing.push('name');
    if (!email) missing.push('email');
    if (!password) missing.push('password');
    if (missing.length) return res.status(400).json({ message: 'Missing fields', missing });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already exists" });

    const hash = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hash });
    res.status(201).json({ message: "User registered" });
  } catch (err) {
    console.error('Register error', err);
    const isDev = process.env.NODE_ENV !== 'production';
    res.status(500).json({ message: 'Server error', error: isDev ? String(err.stack || err) : undefined });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing fields', missing: [!email && 'email', !password && 'password'].filter(Boolean) });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Invalid password" });

    // Ensure secrets are present before signing tokens
    if (!process.env.JWT_SECRET || !process.env.REFRESH_SECRET) {
      return res.status(500).json({ message: "Server configuration error: JWT secrets are not set" });
    }

    const accessToken = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: process.env.ACCESS_EXPIRE });
    const refreshToken = jwt.sign({ id: user._id, email: user.email }, process.env.REFRESH_SECRET, { expiresIn: process.env.REFRESH_EXPIRE });
    tokens.add(refreshToken);
    res.json({ accessToken, refreshToken });
  } catch (err) {
    console.error('Login error', err);
    const isDev = process.env.NODE_ENV !== 'production';
    res.status(500).json({ message: 'Server error', error: isDev ? String(err.stack || err) : undefined });
  }
});

// TOKEN REFRESH
router.post("/token", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: "No refresh token" });
  if (!tokens.exists(refreshToken)) return res.status(403).json({ message: "Invalid refresh token" });

  jwt.verify(refreshToken, process.env.REFRESH_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Expired refresh token" });
    const newAccess = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: process.env.ACCESS_EXPIRE });
    res.json({ accessToken: newAccess });
  });
});

// LOGOUT
router.post("/logout", (req, res) => {
  const { refreshToken } = req.body;
  tokens.remove(refreshToken);
  res.json({ message: "Logged out successfully" });
});

module.exports = router;