import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { addTokenToBlacklist } from "../utils/tokenBlacklist.js";

const router = express.Router();

const ADMIN = {
  username: process.env.ADMIN_USERNAME || "admin",
  // bcrypt hash from environment variable
  password: process.env.ADMIN_PASSWORD_HASH || "$2b$10$XdvMBb/TmY9mwmJPPlGnHOCs9yA.q0G3OOUM26rqOqbZZAfuqRTo2"
};


router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (username !== ADMIN.username) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  const isMatch = await bcrypt.compare(password, ADMIN.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  const token = jwt.sign(
    { role: "admin", username: ADMIN.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
  res.json({ message: "Admin login successful", token });
});

// Admin logout - blacklist current token
router.post('/logout', (req, res) => {
  let token = req.header('authorization');
  if (!token) {
    return res.status(400).json({ message: 'Authorization header missing' });
  }
  token = token.replace('Bearer ', '');
  addTokenToBlacklist(token);
  res.json({ message: 'Admin logged out successfully' });
});


export default router;