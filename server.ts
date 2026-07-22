/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

// Path to subscribers storage
const SUBSCRIBERS_FILE_PATH = path.join(process.cwd(), "subscribers.json");

// Default seeded subscribers for the draw (Empty by default to store only real submissions)
const DEFAULT_SUBSCRIBERS: any[] = [];

// Helper to load subscribers
function loadSubscribers(): any[] {
  try {
    if (fs.existsSync(SUBSCRIBERS_FILE_PATH)) {
      const data = fs.readFileSync(SUBSCRIBERS_FILE_PATH, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading subscribers file, resetting to default:", err);
  }
  // Write default list if not existing or error
  saveSubscribers(DEFAULT_SUBSCRIBERS);
  return DEFAULT_SUBSCRIBERS;
}

// Helper to save subscribers
function saveSubscribers(list: any[]) {
  try {
    fs.writeFileSync(SUBSCRIBERS_FILE_PATH, JSON.stringify(list, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing subscribers file:", err);
  }
}

// Initialize Gemini API client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Ensure file is initialized on startup
  loadSubscribers();

  // Middleware to parse JSON bodies
  app.use(express.json());

  // GET all subscribers
  app.get("/api/subscribers", (req, res) => {
    try {
      const list = loadSubscribers();
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: "Failed to load subscribers" });
    }
  });

  // POST new subscriber
  app.post("/api/subscribers", (req, res) => {
    try {
      const { name, phone, plan, method } = req.body;
      if (!name || !phone) {
        return res.status(400).json({ error: "الاسم ورقم الهاتف مطلوبان للتسجيل في القرعة" });
      }

      const list = loadSubscribers();
      
      // Generate unique random VIP ticket code like VIP-XXXX (e.g. VIP-4721)
      const randomTicketNum = Math.floor(1000 + Math.random() * 9000);
      const prizeCode = `VIP-${randomTicketNum}`;

      const newSub = {
        id: `sub-${Date.now()}`,
        name: name.trim(),
        phone: phone.trim(),
        plan: plan || "basic",
        method: method || "zain",
        date: new Date().toISOString(),
        prizeCode
      };

      list.unshift(newSub); // Add to beginning of array
      saveSubscribers(list);

      res.status(201).json({ success: true, subscriber: newSub });
    } catch (err) {
      res.status(500).json({ error: "Failed to save subscriber" });
    }
  });

  // DELETE a subscriber
  app.delete("/api/subscribers/:id", (req, res) => {
    try {
      const { id } = req.params;
      let list = loadSubscribers();
      const originalLen = list.length;
      list = list.filter(item => item.id !== id);
      
      if (list.length === originalLen) {
        return res.status(404).json({ error: "Subscriber not found" });
      }

      saveSubscribers(list);
      res.json({ success: true, message: "Subscriber deleted successfully" });
    } catch (err) {
      res.status(500).json({ error: "Failed to delete subscriber" });
    }
  });

  // POST Reset subscribers list
  app.post("/api/subscribers/reset", (req, res) => {
    try {
      saveSubscribers(DEFAULT_SUBSCRIBERS);
      res.json({ success: true, list: DEFAULT_SUBSCRIBERS });
    } catch (err) {
      res.status(500).json({ error: "Failed to reset subscribers list" });
    }
  });

  // API endpoint to fetch authentic book pages
  app.post("/api/books/page", async (req, res) => {
    const { bookId, title, author, pageIdx, category, description } = req.body;
    
    if (!title || !author) {
      return res.status(400).json({ error: "Missing title or author parameters" });
    }

    try {
      console.log(`[API] Fetching real content for "${title}" by ${author}, page/chapter: ${pageIdx + 1}`);

      const prompt = `أنت أمين مكتبة أدبية خبير وخبير في التراث العالمي والأدب العربي والأجنبي المترجم.
يرجى تزويدي بالنص الأدبي الحقيقي الأصلي (أو ترجمة أدبية دقيقة وموثوقة تطابق الأصل تماماً) للفصل أو المقطع المقابل للصفحة ${pageIdx + 1} من كتاب "${title}" للكاتب/المؤلف "${author}".

الشروط الإلزامية:
1. يجب أن يكون النص حقيقياً تماماً ومأخوذاً من الكتاب الأصلي، وليس نصاً تعبيرياً أو توليدياً عشوائياً.
2. لا تكتب أي مقدمات أو شروح أو هوامش أو عبارات مثل "إليك النص الأصلي..." أو "هذه ترجمة...". ابدأ بكتابة النص الأدبي من الكتاب مباشرة.
3. يرجى كتابة نص غني وطويل نسبياً (بين 250 إلى 400 كلمة) يصف أحداثاً أو أفكاراً حقيقية من هذا الموضع في الكتاب الأصلي.
4. إذا كان الكتاب ديواناً شعرياً، فاكتب أبياتاً وقصائد حقيقية كاملة للشاعر من هذا الديوان مع ذكر اسم القصيدة.
5. يجب أن يكون الأسلوب بليغاً وباللغة العربية الفصحى الفاخرة، ومطابقاً تماماً لترجمة أو أسلوب الكاتب الأصلي (رواية، فلسفة، تطوير ذات، علوم، إلخ).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const text = response.text || "";
      res.json({ text: text.trim() });
    } catch (error: any) {
      console.error("[API] Gemini API Error:", error);
      res.status(500).json({ 
        error: error.message || "Failed to generate authentic book content",
        fallback: true 
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Vite middleware for development or serving build in production
  if (process.env.NODE_ENV !== "production") {
    console.log("[Server] Running in DEVELOPMENT mode. Mounting Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[Server] Running in PRODUCTION mode. Serving static files...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("[Server] Failed to start:", err);
});
