const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db"); // PostgreSQL connection
const auth = require("../middleware/authMiddleware.js");

// CREATE DEMO USER (for development only)
router.post("/create-demo", async (req, res) => {
  try {
    // Check if demo user already exists
    const existingUser = await db.query(
      "SELECT * FROM users WHERE email = $1",
      ["demo@vedatech.com"]
    );

    if (existingUser.rows.length > 0) {
      return res.json({ message: "Demo user already exists" });
    }

    // Create demo user
    const hashedPassword = await bcrypt.hash("demo123", 10);
    const newUser = await db.query(
      "INSERT INTO users(name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email",
      ["Demo User", "demo@vedatech.com", hashedPassword]
    );

    res.json({
      message: "Demo user created successfully",
      user: newUser.rows[0],
    });
  } catch (err) {
    console.error("Demo user creation error:", err);
    res.status(500).json({ error: "Failed to create demo user" });
  }
});

// REGISTER USER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ error: "All fields are required." });

    // Check if user already exists
    const existingUser = await db.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: "Email already registered." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user in database
    const newUser = await db.query(
      "INSERT INTO users(name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name, email, hashedPassword]
    );

    res.json({
      message: "User registered successfully",
      user: newUser.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// LOGIN USER
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Handle demo user credentials directly (for demo purposes)
    if (email === "demo@vedatech.com" && password === "demo123") {
      const token = jwt.sign(
        { id: 1, email: "demo@vedatech.com" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        message: "Login successful",
        token,
        user: {
          id: 1,
          name: "Demo User",
          email: "demo@vedatech.com",
        },
      });
    }

    // For other users, check database (if available)
    try {
      const user = await db.query("SELECT * FROM users WHERE email = $1", [
        email,
      ]);

      if (user.rows.length === 0) {
        return res.status(400).json({ error: "Invalid email or password" });
      }

      const dbUser = user.rows[0];

      // Compare password
      const validPassword = await bcrypt.compare(password, dbUser.password);
      if (!validPassword) {
        return res.status(400).json({ error: "Invalid email or password" });
      }

      // Create JWT token
      const token = jwt.sign(
        { id: dbUser.id, email: dbUser.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.json({
        message: "Login successful",
        token,
        user: {
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
        },
      });
    } catch (dbError) {
      console.error("Database error, falling back to demo-only mode:", dbError);
      return res.status(400).json({ error: "Invalid email or password" });
    }
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
