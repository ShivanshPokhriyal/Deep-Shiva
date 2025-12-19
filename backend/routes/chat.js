const express = require("express");
const router = express.Router();
const db = require("../db");
const auth = require("../middleware/authMiddleware.js");
const { v4: uuidv4 } = require("uuid");

// For starting a new conversation
router.post("/start", auth, async (req, res) => {
  try {
    const result = await db.query(
      `INSERT INTO conversations (user_id, title)
       VALUES ($1, $2)
       RETURNING id`,
      [req.user.id, "New Conversation"]
    );

    res.json({ conversation_id: result.rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to start conversation" });
  }
});

// For saving a message in conversation
router.post("/message", auth, async (req, res) => {
  const { conversation_id, user_message, bot_message } = req.body;

  if (!conversation_id || !user_message || !bot_message) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    // To insert user message
    await db.query(
      `INSERT INTO messages (conversation_id, sender, text)
       VALUES ($1, 'user', $2)`,
      [conversation_id, user_message]
    );

    // To insert bot message
    await db.query(
      `INSERT INTO messages (conversation_id, sender, text)
       VALUES ($1, 'bot', $2)`,
      [conversation_id, bot_message]
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save message" });
  }
});

// For getting all user conversations
router.get("/list", auth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM conversations WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch conversations" });
  }
});

// For getting full conversation history
router.get("/history/:conversation_id", auth, async (req, res) => {
  try {
    const { conversation_id } = req.params;

    const result = await db.query(
      `SELECT sender, text, created_at 
       FROM messages 
       WHERE conversation_id = $1
       ORDER BY created_at ASC`,
      [conversation_id]
    );

    res.json({
      conversation_id,
      messages: result.rows,
    });
  } catch (err) {
    console.error("History error:", err);
    res.status(500).json({ error: "Failed to fetch history" });
  }
}); //
// NEW: Main Chat Route (RAG Integration)
const axios = require("axios");
router.post("/", auth, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Message is required" });
    }

    console.log("🗣 User asked:", message);

    let answer = null;

    // -------------------------------
    // 1️⃣ TRY RAG FIRST
    // -------------------------------
    try {
      const rag = await axios.post("http://localhost:8000/query", {
        question: message,
        k: 5,
        score_threshold: 0.5,
      });

      if (rag.data && rag.data.answer) {
        console.log("📘 RAG response used");
        answer = rag.data.answer;
      }
    } catch (err) {
      console.log("⚠️ RAG not reachable → falling back");
    }

    // -------------------------------
    // 2️⃣ FALLBACK TO GROQ
    // -------------------------------
    if (!answer) {
      try {
        const groq = await axios.post(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            model: "llama3-8b-8192",
            messages: [
              {
                role: "system",
                content:
                  "You are VedaTech, a friendly medical and emergency assistant chatbot.",
              },
              { role: "user", content: message },
            ],
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
            },
          }
        );

        answer = groq.data.choices[0].message.content;
        console.log("🤖 Groq responded");
      } catch (err) {
        console.log("💥 Groq failed:", err.response?.data || err.message);
      }
    }

    // -------------------------------
    // 3️⃣ FINAL SAFETY FALLBACK
    // -------------------------------
    if (!answer) {
      answer = "I'm sorry, I'm having trouble responding right now.";
      console.log("❗ Using final fallback");
    }

    return res.json({ reply: answer });
  } catch (err) {
    console.error("💥 Chat Route Error:", err);
    return res.status(500).json({ error: "Chat failed" });
  }
});

module.exports = router;
