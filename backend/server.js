const express = require('express');
const cors = require('cors');
const axios = require('axios');
const Parser = require('rss-parser');
const multer = require('multer');
const FormData = require('form-data');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// ----------------------------
// Middleware
// ----------------------------
app.use(cors());
// Increase body size limits to allow large base64 fileContent in JSON
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Mount routes
app.use('/api/auth', authRoutes);

// ----------------------------
// API Keys & URLs
// ----------------------------
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const SARVAM_API_KEY = process.env.SARVAM_API_KEY;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text";

console.log("DEBUG SARVAM KEY:", SARVAM_API_KEY);

// ----------------------------
// Health Check
// ----------------------------
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    groqConfigured: !!GROQ_API_KEY,
    sarvamConfigured: !!SARVAM_API_KEY,
  });
});

// ----------------------------
// File Upload (PDF/DOCX/STT)
// ----------------------------
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// Text extraction dependencies
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

// ----------------------------
// ⭐ Sarvam Speech-to-Text
// ----------------------------
app.post("/api/speech-to-text", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No audio provided" });
    if (!SARVAM_API_KEY)
      return res.status(500).json({ error: "Sarvam API key not configured" });

    const form = new FormData();
    form.append("file", req.file.buffer, {
      filename: "audio.webm",
      contentType: req.file.mimetype || "audio/webm",
    });
    form.append("model", "saarika:v2.5");
    form.append("language_code", "unknown");

    const sttResponse = await axios.post(SARVAM_STT_URL, form, {
      headers: {
        ...form.getHeaders(),
        "api-subscription-key": SARVAM_API_KEY,
      },
      timeout: 60000,
    });

    const text = sttResponse.data?.transcript || "";
    return res.json({ text });
  } catch (err) {
    console.error(
      "Sarvam STT error:",
      err.response?.data || err.message || err
    );
    res.status(500).json({ error: "STT failed" });
  }
});

// ----------------------------
// Extract text from uploaded files (PDF, DOCX, TXT)
// Frontend expects POST /api/extract-text with form-data 'file'
// ----------------------------
app.post('/api/extract-text', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const buffer = req.file.buffer;
    const originalName = req.file.originalname || 'file';
    const lower = (originalName.split('.').pop() || '').toLowerCase();

    // PDF
    if (lower === 'pdf' || req.file.mimetype === 'application/pdf') {
      try {
        const data = await pdfParse(buffer);
        const text = (data && data.text) ? data.text : '';
        return res.json({ text: text || 'No text content found in PDF.' });
      } catch (err) {
        console.error('PDF parse error:', err.message || err);
        return res.status(500).json({ error: 'Failed to parse PDF file.' });
      }
    }

    // DOCX (mammoth works for .docx)
    if (lower === 'docx' || req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      try {
        const result = await mammoth.extractRawText({ buffer });
        const text = result.value || '';
        return res.json({ text: text || 'No text content found in document.' });
      } catch (err) {
        console.error('DOCX parse error:', err.message || err);
        return res.status(500).json({ error: 'Failed to parse DOCX file.' });
      }
    }

    // Plain text
    if (req.file.mimetype.startsWith('text/') || lower === 'txt') {
      const text = buffer.toString('utf8');
      return res.json({ text: text || 'No text content found in text file.' });
    }

    // Unsupported
    return res.status(400).json({ error: 'Unsupported file type for text extraction.' });
  } catch (err) {
    console.error('Extract text error:', err.message || err);
    return res.status(500).json({ error: 'Failed to extract text from file.' });
  }
});

// ----------------------------
// ⭐ RAG + LLM Chat Route
// ----------------------------
// ----------------------------
// Chat Route (Fallback to Groq if RAG fails)
// ----------------------------
// Yoga recommendation endpoint - Personalized yoga & wellness recommendations
app.post('/api/yoga-recommendation', async (req, res) => {
  try {
    const { problem } = req.body || {};

    if (!problem || !problem.trim()) {
      return res.status(400).json({ error: 'Please provide a health concern or problem.' });
    }

    if (!GROQ_API_KEY) {
      return res.status(500).json({ error: 'API key not configured. Please check your server .env file.' });
    }

    const messages = [
      {
        role: 'system',
        content: `You are an expert yoga and wellness advisor. For a given short user problem, provide a concise, practical set of recommendations including:\n- YOGA POSES (with brief instructions),\n- BREATHING EXERCISES (pranayama),\n- DURATION & FREQUENCY,\n- CONTRAINDICATIONS / SAFETY NOTES,\n- SIMPLE AYURVEDIC / LIFESTYLE TIPS.\nReturn the answer as plain text (markdown is ok) and keep it focused and actionable.`
      },
      { role: 'user', content: `User problem: ${problem.trim()}` }
    ];

    const response = await axios.post(
      GROQ_API_URL,
      {
        model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        messages,
        temperature: 0.7,
        max_tokens: 800,
        top_p: 1,
        stream: false
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 60000
      }
    );

    if (!response.data) {
      return res.status(500).json({ error: 'No data received from API service.' });
    }

    if (response.data.error) {
      return res.status(500).json({ error: response.data.error.message || 'API returned an error.' });
    }

    let aiResponse = null;
    if (response.data.choices && response.data.choices[0]) {
      aiResponse = response.data.choices[0].message?.content || response.data.choices[0].delta?.content;
    } else if (response.data.content) {
      aiResponse = response.data.content;
    } else if (response.data.message && response.data.message.content) {
      aiResponse = response.data.message.content;
    }

    if (!aiResponse || !aiResponse.trim()) {
      return res.status(500).json({ error: 'No response content received from API.' });
    }

    return res.json({ recommendation: aiResponse });
  } catch (error) {
    console.error('Yoga Recommendation Error:', error.response?.data || error.message || error);
    const status = error.response?.status || 500;
    const message = error.response?.data?.error?.message || error.message || 'Unable to get recommendation';
    return res.status(status).json({ error: message });
  }
});

// Curated list of major government health schemes used by the API
const majorHealthSchemes = [
  {
    name: "Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (PM-JAY)",
    description: "Health insurance scheme providing coverage for secondary and tertiary care hospitalization.",
    coverage: "Up to specified treatment packages depending on case",
    eligibility: "Families identified as per SECC database (rural) and occupational categories (urban)",
    officialLink: "https://pmjay.gov.in/",
    category: "Health Insurance",
    status: "Active",
    launchDate: "2018"
  },
  {
    name: "Pradhan Mantri Jan Aushadhi Yojana (PMJAY)",
    description: "Provides quality generic medicines at affordable prices through Jan Aushadhi Kendras.",
    coverage: "Significant cost reduction compared to branded medicines",
    eligibility: "Available to all citizens",
    officialLink: "https://janaushadhi.gov.in/",
    category: "Medicine",
    status: "Active",
    launchDate: "2008"
  },
  {
    name: "National Health Mission (NHM)",
    description: "Comprehensive health programme covering rural and urban areas focused on maternal and child health.",
    coverage: "Wide range of public health services",
    eligibility: "All citizens",
    officialLink: "https://nhm.gov.in/",
    category: "Public Health",
    status: "Active",
    launchDate: "2013"
  },
  {
    name: "Rashtriya Swasthya Bima Yojana (RSBY)",
    description: "Health insurance scheme for below poverty line families.",
    coverage: "Insurance cover as per scheme rules",
    eligibility: "Below Poverty Line (BPL) families",
    officialLink: "https://rsby.gov.in/",
    category: "Health Insurance",
    status: "Active",
    launchDate: "2008"
  },
  {
    name: "Pradhan Mantri Suraksha Bima Yojana (PMSBY)",
    description: "Accidental death and disability insurance scheme.",
    coverage: "₹2 lakh for accidental death or permanent disability",
    eligibility: "Citizens aged 18-70 years with a bank account",
    officialLink: "https://www.jansuraksha.gov.in/",
    category: "Insurance",
    status: "Active",
    launchDate: "2015"
  },
  {
    name: "National Digital Health Mission (NDHM)",
    description: "Digital health ecosystem providing health ID and digital health records.",
    coverage: "Digital health infrastructure",
    eligibility: "All citizens",
    officialLink: "https://ndhm.gov.in/",
    category: "Digital Health",
    status: "Active",
    launchDate: "2020"
  },
  {
    name: "Pradhan Mantri Matru Vandana Yojana (PMMVY)",
    description: "Maternity benefit programme providing financial assistance to pregnant and lactating mothers.",
    coverage: "Cash benefit in installments",
    eligibility: "Pregnant and lactating mothers",
    officialLink: "https://wcd.nic.in/schemes/pradhan-mantri-matru-vandana-yojana",
    category: "Maternal Health",
    status: "Active",
    launchDate: "2017"
  },
  {
    name: "National Tuberculosis Elimination Programme (NTEP)",
    description: "Comprehensive programme for TB prevention, diagnosis, and treatment.",
    coverage: "Free TB diagnosis and treatment",
    eligibility: "All TB patients",
    officialLink: "https://tbcindia.gov.in/",
    category: "Disease Control",
    status: "Active",
    launchDate: "1997"
  }

];

// ----------------------------
  // Hospitals lookup (OpenStreetMap Overpass API)
  // GET /api/hospitals?lat=<>&lon=<>&radius=<meters>
  // Returns: { success: true, count: N, hospitals: [...] }
  // Each hospital: { id, name, lat, lon, tags, distanceKm }
  // ----------------------------
  app.get('/api/hospitals', async (req, res) => {
    try {
      const lat = parseFloat(req.query.lat);
      const lon = parseFloat(req.query.lon);
      const radius = parseInt(req.query.radius || '5000', 10);

      if (isNaN(lat) || isNaN(lon)) {
        return res.status(400).json({ success: false, error: 'Invalid lat/lon parameters' });
      }

      // Build Overpass QL query: search for amenity=hospital and healthcare variants
      const q = `
        [out:json][timeout:25];
        (
          node["amenity"="hospital"](around:${radius},${lat},${lon});
          way["amenity"="hospital"](around:${radius},${lat},${lon});
          relation["amenity"="hospital"](around:${radius},${lat},${lon});
          node["healthcare"~"hospital|clinic|doctors"](around:${radius},${lat},${lon});
          way["healthcare"~"hospital|clinic|doctors"](around:${radius},${lat},${lon});
          relation["healthcare"~"hospital|clinic|doctors"](around:${radius},${lat},${lon});
        );
        out center meta;`;

      const overpassUrl = 'https://overpass-api.de/api/interpreter';

    let elements = [];
    try {
      const overpassResp = await axios.post(overpassUrl, `data=${encodeURIComponent(q)}`, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 30000
      });

      elements = overpassResp.data && overpassResp.data.elements ? overpassResp.data.elements : [];
    } catch (overpassErr) {
      console.error('Overpass API error, using fallback mock data:', overpassErr.response?.data || overpassErr.message);
      
      // Fallback: Return some mock hospitals near the provided coordinates
      elements = [
        {
          type: 'node',
          id: 1,
          lat: lat + 0.005,
          lon: lon + 0.005,
          tags: {
            name: 'General Hospital',
            amenity: 'hospital',
            emergency: 'yes',
            phone: '+91-123-456-7890'
          }
        },
        {
          type: 'node', 
          id: 2,
          lat: lat - 0.003,
          lon: lon + 0.002,
          tags: {
            name: 'City Medical Center',
            amenity: 'hospital',
            healthcare: 'hospital'
          }
        },
        {
          type: 'node',
          id: 3,
          lat: lat + 0.001,
          lon: lon - 0.004,
          tags: {
            name: 'Emergency Care Hospital',
            amenity: 'hospital',
            emergency: 'yes'
          }
        }
      ];
    }
      const toRad = (v) => (v * Math.PI) / 180;
      const distanceKm = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // km
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return Math.round(R * c * 100) / 100; // round to 2 decimals
      };

      const hospitals = elements.map(el => {
        let plat = null;
        let plon = null;
        if (el.type === 'node') {
          plat = el.lat; plon = el.lon;
        } else if (el.center && typeof el.center.lat === 'number') {
          plat = el.center.lat; plon = el.center.lon;
        }

        return {
          id: `${el.type}/${el.id}`,
          osm_id: el.id,
          type: el.type,
          name: (el.tags && (el.tags.name || el.tags.official_name)) || null,
          lat: plat,
          lon: plon,
          tags: el.tags || {},
          distanceKm: (plat && plon) ? distanceKm(lat, lon, plat, plon) : null
        };
      }).filter(h => h.lat && h.lon);

      // Sort by distance
      hospitals.sort((a,b) => (a.distanceKm || 999999) - (b.distanceKm || 999999));

      return res.json({ success: true, count: hospitals.length, hospitals });
    } catch (err) {
      console.error('Hospitals lookup error:', err.response?.data || err.message || err);
      // If Overpass rate limit or error, respond 503
      if (err.response?.status === 429) {
        return res.status(503).json({ success: false, error: 'Overpass service rate-limited. Please try again later.' });
      }
      return res.status(500).json({ success: false, error: 'Unable to fetch hospitals. Please try again later.' });
    }
  });

// Function to filter health-related news from RSS feed
const isHealthRelated = (title, description) => {
  const healthKeywords = [
    'health', 'hospital', 'medical', 'scheme', 'ayushman', 'pm-jay', 
    'medicine', 'treatment', 'disease', 'wellness', 'healthcare', 
    'insurance', 'aushadhi', 'swasthya', 'arogya', 'jan aushadhi',
    'maternal', 'child health', 'tuberculosis', 'covid', 'vaccine'
  ];
  
  const text = `${title} ${description}`.toLowerCase();
  return healthKeywords.some(keyword => text.includes(keyword));
};

// Get government health schemes from RSS feeds and curated list
app.get('/api/health-schemes', async (req, res) => {
  try {
    const { type = 'all' } = req.query; // 'all', 'curated', 'news'
    
    const result = {
      curated: majorHealthSchemes,
      news: [],
      lastUpdated: new Date().toISOString()
    };

    // Fetch recent health-related news from PIB RSS feed
    if (type === 'all' || type === 'news') {
      try {
        // PIB Health RSS Feed
        const pibHealthFeed = await parser.parseURL('https://pib.gov.in/rss.aspx?catid=101');
        
        // Filter health-related items
        const healthNews = pibHealthFeed.items
          .filter(item => isHealthRelated(item.title || '', item.contentSnippet || item.content || ''))
          .slice(0, 10) // Get latest 10 health-related news
          .map(item => ({
            title: item.title,
            description: item.contentSnippet || item.content || '',
            link: item.link,
            pubDate: item.pubDate || item.isoDate,
            source: 'Press Information Bureau (PIB)'
          }));

        result.news = healthNews;
      } catch (rssError) {
        console.error('Error fetching RSS feed:', rssError.message);
        // Continue without RSS data if it fails
      }
    }

    // Return based on type requested
    if (type === 'curated') {
      res.json({ schemes: result.curated, lastUpdated: result.lastUpdated });
    } else if (type === 'news') {
      res.json({ news: result.news, lastUpdated: result.lastUpdated });
    } else {
      res.json(result);
    }

  } catch (error) {
    console.error('Error fetching health schemes:', error);
    res.status(500).json({ 
      error: 'Unable to fetch health schemes',
      message: error.message,
      curated: majorHealthSchemes // Return curated list even if RSS fails
    });
  }
});

// Chat endpoint - General health questions using Groq API
app.post('/api/chat', upload.single('file'), async (req, res) => {
  try {
    // Support both JSON body (frontend sending fileContent) and multipart form uploads
    let { message, mode = 'normal', conversationHistory = [], fileContent = null } = req.body;

    // When multipart/form-data is used, multer sets text fields in req.body as strings
    if (typeof conversationHistory === 'string') {
      try {
        conversationHistory = JSON.parse(conversationHistory);
      } catch (e) {
        conversationHistory = [];
      }
    }

    // If a file was uploaded via multipart, extract text server-side and build fileContent
    if (req.file) {
      const origName = req.file.originalname || 'file';
      const lowerExt = (origName.split('.').pop() || '').toLowerCase();
      try {
        if (lowerExt === 'pdf' || req.file.mimetype === 'application/pdf') {
          const data = await pdfParse(req.file.buffer);
          fileContent = {
            fileName: origName,
            type: 'pdf',
            content: data.text || '',
            fileExtension: 'pdf',
            mimeType: req.file.mimetype,
          };
        } else if (lowerExt === 'docx' || req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
          const result = await mammoth.extractRawText({ buffer: req.file.buffer });
          fileContent = {
            fileName: origName,
            type: 'doc',
            content: result.value || '',
            fileExtension: 'docx',
            mimeType: req.file.mimetype,
          };
        } else if (req.file.mimetype.startsWith('text/')) {
          fileContent = {
            fileName: origName,
            type: 'text',
            content: req.file.buffer.toString('utf8'),
            fileExtension: lowerExt,
            mimeType: req.file.mimetype,
          };
        } else {
          // For images or unsupported types, set minimal metadata
          fileContent = {
            fileName: origName,
            type: 'image',
            content: '',
            fileExtension: lowerExt,
            mimeType: req.file.mimetype,
          };
        }
      } catch (extractErr) {
        console.error('Server-side file extraction error:', extractErr.message || extractErr);
        // continue without fileContent
      }
    }

    // If message was provided as a string field (multipart), ensure it's a string
    if (typeof message !== 'string') {
      message = (message || '').toString();
    }

    // Debug log: summarize incoming fileContent to verify frontend sent extracted text
    if (fileContent) {
      try {
        const fname = fileContent.fileName || fileContent.file || 'unknown';
        const ftype = fileContent.type || fileContent.mimeType || 'unknown';
        const preview = (fileContent.content || '').toString().substring(0, 500);
        console.log(`Incoming chat request includes fileContent: name=${fname}, type=${ftype}, preview=${preview.length} chars\n--preview--\n${preview}`);
      } catch (logErr) {
        console.error('Error logging fileContent summary:', logErr.message || logErr);
      }
    } else {
      console.log('Incoming chat request: no fileContent attached');
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ 
        error: 'Please provide a message.' 
      });
    }

    if (!GROQ_API_KEY) {
      return res.status(500).json({ 
        error: 'API key not configured. Please check your server .env file.' 
      });
    }

    // Build conversation context from history
    const messages = [];
    
    if (mode === 'normal') {
      // System prompt for general health questions
      messages.push({
        role: 'system',
        content: `You are a helpful and knowledgeable health advisor. Provide accurate, evidence-based health information and advice. 
        
        Guidelines:
        - Answer health-related questions clearly and concisely
        - Provide practical, actionable advice
        - If asked about symptoms, suggest consulting a healthcare professional for diagnosis
        - Be empathetic and supportive
        - Use simple language that's easy to understand
        - Include safety warnings when discussing medications or treatments
        - For serious health concerns, always recommend seeing a doctor
        
        Keep responses informative, helpful, and under 300 words unless more detail is specifically requested.`
      });
    } else if (mode === 'ayurveda') {
      // System prompt for Ayurveda mode (will be enhanced with RAG later)
      messages.push({
        role: 'system',
        content: `You are an expert Ayurvedic wellness advisor. Provide advice based on Ayurvedic principles including doshas, diet, lifestyle, and natural remedies.
        
        Note: RAG (Retrieval Augmented Generation) integration is coming soon for more detailed Ayurvedic knowledge.`
      });
    }

    // If there's an uploaded file (processed by frontend), include it as context
    if (fileContent) {
      try {
        const maxContextChars = 8000;
        const filename = fileContent.fileName || 'uploaded_file';
        const ftype = (fileContent.type || '').toLowerCase();
        if (ftype === 'pdf' || ftype === 'doc' || ftype === 'text' || ftype === 'docx') {
          const content = (fileContent.content || '').toString();
          const truncated = content.length > maxContextChars ? content.substring(0, maxContextChars) + '\n...[truncated]' : content;
          messages.push({
            role: 'system',
            content: `Context from uploaded file (${filename}):\n${truncated}`
          });
        } else if (ftype === 'image') {
          messages.push({
            role: 'system',
            content: `User uploaded an image file named ${filename}. No OCR was performed; please ask clarifying questions if needed.`
          });
        } else {
          // Generic fallback for unknown types
          const content = (fileContent.content || '').toString();
          const truncated = content.length > 2000 ? content.substring(0, 2000) + '\n...[truncated]' : content;
          messages.push({ role: 'system', content: `Attached file (${filename}) content: ${truncated}` });
        }
      } catch (fcErr) {
        console.error('Error processing fileContent for chat context:', fcErr.message || fcErr);
      }
    }

    // Add conversation history for context
    conversationHistory.forEach(msg => {
      if (msg.type === 'user') {
        messages.push({ role: 'user', content: msg.text });
      } else if (msg.type === 'ai') {
        messages.push({ role: 'assistant', content: msg.text });
      }
    });

    // Add current user message
    messages.push({
      role: 'user',
      content: message.trim()
    });

    // Decide routing: PDFs should always be handled by Groq (even in ayurveda mode)
    const fileIsPDF = !!(fileContent && ((fileContent.type || '').toLowerCase().includes('pdf') || (fileContent.fileExtension || '').toLowerCase() === 'pdf'));

    // If the request is for Ayurveda mode, use RAG only (no Groq fallback), unless the uploaded file is a PDF
    if (mode === 'ayurveda' && !fileIsPDF) {
      const RAG_URL = process.env.RAG_URL || 'http://localhost:8000/query';
      try {
        console.log('Calling RAG service for ayurveda mode:', RAG_URL);

        // Build question payload, including uploaded file context if available
        let ragQuestion = message.trim();
        if (fileContent && fileContent.content) {
          const filename = fileContent.fileName || 'uploaded_file';
          const ftype = (fileContent.type || '').toLowerCase();
          if (ftype === 'pdf' || ftype === 'doc' || ftype === 'docx' || ftype === 'text') {
            const contentPreview = (fileContent.content || '').toString().substring(0, 15000);
            ragQuestion += `\n\nContext from uploaded file (${filename}):\n${contentPreview}`;
          } else if (ftype === 'image') {
            ragQuestion += `\n\nUser uploaded an image file named ${filename}. No OCR available.`;
          } else {
            const preview = (fileContent.content || '').toString().substring(0, 8000);
            ragQuestion += `\n\nAttached file (${filename}) content preview:\n${preview}`;
          }
        }

        const ragResp = await axios.post(
          RAG_URL,
          { question: ragQuestion, k: 5, score_threshold: 0.5 },
          { headers: { 'Content-Type': 'application/json' }, timeout: 120000 }
        );

        // Accept different response shapes from RAG API
        const ragData = ragResp.data || {};
        const ragAnswer = ragData.answer || ragData.answer_text || ragData.answerText || null;
        const docs = ragData.documents_used || ragData.sources || ragData.documents || [];

        if (ragAnswer !== null) {
          // Normalize documents to `sources` array with useful fields
          const sources = Array.isArray(docs)
            ? docs.map(d => ({ score: d.score, content: d.content, metadata: d.metadata || d }))
            : [];

          return res.json({ response: ragAnswer, sources });
        }

        console.error('RAG returned no answer:', JSON.stringify(ragData, null, 2));
        return res.status(502).json({ error: 'RAG returned no answer for the query.' });
      } catch (ragErr) {
        console.error('RAG service error:', ragErr.response?.status, ragErr.response?.data || ragErr.message);
        const status = ragErr.response?.status || 503;
        return res.status(status).json({ error: 'RAG service unavailable or returned an error.' });
      }
    }

    console.log(`Making Groq API chat request (mode: ${mode})`);
    const response = await axios.post(
      GROQ_API_URL,
      {
        model: 'llama-3.1-8b-instant',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000,
        top_p: 1,
        stream: false
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('Groq API chat response received');

    // Extract the response content
    if (!response.data) {
      console.error('No data in API response');
      return res.status(500).json({ 
        error: 'No data received from API service.' 
      });
    }

    // Check for error in response
    if (response.data.error) {
      console.error('API returned error:', response.data.error);
      return res.status(500).json({ 
        error: response.data.error.message || 'API returned an error.' 
      });
    }

    // Extract content from response
    let aiResponse = null;
    
    if (response.data.choices && response.data.choices[0]) {
      if (response.data.choices[0].message && response.data.choices[0].message.content) {
        aiResponse = response.data.choices[0].message.content;
      } else if (response.data.choices[0].delta && response.data.choices[0].delta.content) {
        aiResponse = response.data.choices[0].delta.content;
      }
    } else if (response.data.content) {
      aiResponse = response.data.content;
    } else if (response.data.message && response.data.message.content) {
      aiResponse = response.data.message.content;
    }
    
    if (!aiResponse || !aiResponse.trim()) {
      console.error('No content in API response. Full response:', JSON.stringify(response.data, null, 2));
      return res.status(500).json({ 
        error: 'No response content received from API.' 
      });
    }
    
    console.log('Successfully extracted chat response, length:', aiResponse.length);
    res.json({ response: aiResponse });
  } catch (error) {
    console.error('Groq API Chat Error Details:');
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Response status:', error.response?.status);
    console.error('Response data:', JSON.stringify(error.response?.data, null, 2));
    
    // Handle different error types
    if (error.response?.status === 401) {
      return res.status(401).json({ 
        error: 'Invalid API key. Please check your Groq API key.' 
      });
    } else if (error.response?.status === 429) {
      return res.status(429).json({ 
        error: 'Rate limit exceeded. Please try again in a few moments.' 
      });
    } else if (error.response?.status === 503) {
      return res.status(503).json({ 
        error: 'Service temporarily unavailable. Please try again.' 
      });
    } else if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return res.status(503).json({ 
        error: 'Unable to connect to the API service. Please check your internet connection.' 
      });
    } else {
      const errorMessage = error.response?.data?.error?.message || 
                          error.response?.data?.message || 
                          error.message || 
                          'Unable to get response. Please try again later.';
      return res.status(500).json({ 
        error: errorMessage 
      });
    }
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  if (!GROQ_API_KEY) console.warn("⚠️ Missing GROQ_API_KEY");
  if (!SARVAM_API_KEY) console.warn("⚠️ Missing SARVAM_API_KEY");
});
