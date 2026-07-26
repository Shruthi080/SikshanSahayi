import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import crypto from "crypto";


// --- RAG & Vector Store (in-memory for now, swap for Chroma/Qdrant later) ---
import { 
  extractTextFromPDF, 
  chunkText, 
  embedChunks, 
  findRelevantChunks,
  type CurriculumChunk 
} from "./src/ragEngine";

// --- State Board Curriculum Data ---
import { 
  KSEEB_BOOKS, 
  type StateBoardBook,
  type Chapter 
} from "./src/curriculumData";

// --- Semantic Cache ---
import { SemanticCache } from "./src/semanticCache";

// --- Multilingual Pipeline ---
import { 
  translateToEnglish,
  translateFromEnglish,
  detectLanguage,
  type SupportedLanguage 
} from "./src/multilingual";

// --- Cost Tracker ---
import { CostTracker } from "./src/costTracker";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// ==========================
// GLOBAL STATE
// ==========================

let aiClient: GoogleGenAI | null = null;
const semanticCache = new SemanticCache();
const costTracker = new CostTracker();

// In-memory vector store for uploaded curriculum (swap for persistent DB in production)
let curriculumVectorStore: CurriculumChunk[] = [];

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    console.warn("[WARN] GEMINI_API_KEY not configured. Using offline mode.");
    return null;
  }
  if (!aiClient) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: { "User-Agent": "shiksha-aligned-rural-edu" },
        },
      });
    } catch (err) {
      console.error("[ERROR] Failed to initialize Gemini:", err);
      return null;
    }
  }
  return aiClient;
}

// ==========================
// HEALTH & METRICS
// ==========================

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    mode: process.env.NODE_ENV || "development",
    cacheSize: semanticCache.size(),
    totalCost: costTracker.getTotalCost(),
    curriculumLoaded: curriculumVectorStore.length,
  });
});

app.get("/api/metrics/cost", (req, res) => {
  res.json(costTracker.getReport());
});

// ==========================
// CURRICULUM MANAGEMENT (RAG)
// ==========================

// Upload a state board textbook PDF and index it for RAG
app.post("/api/curriculum/upload", async (req: express.Request, res: express.Response) => {
  const { pdfBase64, board, grade, subject, language } = req.body;

  if (!pdfBase64 || !board || !grade || !subject) {
    res.status(400).json({ error: "Missing required fields: pdfBase64, board, grade, subject" });
    return;
  }

  try {
    // Decode base64 PDF
    const pdfBuffer = Buffer.from(pdfBase64, "base64");
    const tempPath = `/tmp/curriculum_${Date.now()}.pdf`;
    fs.writeFileSync(tempPath, pdfBuffer);

    // Extract text
    const rawText = await extractTextFromPDF(tempPath);
    
    // Chunk and embed
    const chunks = chunkText(rawText, { chunkSize: 512, overlap: 128 });
    const embeddedChunks = await embedChunks(chunks, {
      board,
      grade: parseInt(grade, 10),
      subject,
      language: language || "kannada",
      sourceFile: tempPath,
    });

    // Add to vector store
    curriculumVectorStore.push(...embeddedChunks);

    // Cleanup temp file
    fs.unlinkSync(tempPath);

    res.json({
      success: true,
      chunksIndexed: embeddedChunks.length,
      board,
      grade,
      subject,
      language,
    });
  } catch (err) {
    console.error("[ERROR] Curriculum upload failed:", err);
    res.status(500).json({ error: "Failed to process curriculum PDF", details: String(err) });
  }
});

// List loaded curriculum
app.get("/api/curriculum/list", (req, res) => {
  const summary = curriculumVectorStore.reduce((acc, chunk) => {
    const key = `${chunk.metadata.board}|${chunk.metadata.grade}|${chunk.metadata.subject}|${chunk.metadata.language}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  res.json({
    totalChunks: curriculumVectorStore.length,
    loadedCurricula: Object.entries(summary).map(([key, count]) => {
      const [board, grade, subject, language] = key.split("|");
      return { board, grade, subject, language, chunkCount: count };
    }),
  });
});

// ==========================
// CORE: LESSON PLAN GENERATOR
// ==========================

app.post("/api/teacher/lesson-plan", async (req: express.Request, res: express.Response) => {
  const {
    teacherName,
    schoolName,
    board,
    grade,
    subject,
    chapterTitle,
    language,
    classDuration,
    studentCount,
    priorKnowledge,
    availableMaterials,
  } = req.body;

  if (!board || !grade || !subject || !chapterTitle || !language) {
    res.status(400).json({ error: "Missing required: board, grade, subject, chapterTitle, language" });
    return;
  }

  const lang = detectLanguage(language);
  const cacheKey = `${board}|${grade}|${subject}|${chapterTitle}|${lang}|${classDuration}`;
  
  // --- SEMANTIC CACHE CHECK ---
  const cached = semanticCache.get(cacheKey);
  if (cached) {
    costTracker.recordCacheHit();
    res.json({
      ...cached,
      source: "semantic_cache",
      costSaved: "~₹0.50",
    });
    return;
  }

  // --- RAG RETRIEVAL ---
  const query = `Lesson plan for ${subject} Grade ${grade} ${chapterTitle} ${board} ${classDuration} minutes`;
  const relevantChunks = findRelevantChunks(curriculumVectorStore, query, 5);
  
  const curriculumContext = relevantChunks.length > 0
    ? relevantChunks.map(c => `[From ${c.metadata.sourceFile}]: ${c.text}`).join("\n\n")
    : "No uploaded curriculum found. Using general pedagogical knowledge.";

  // --- PROMPT CONSTRUCTION ---
  const systemPrompt = `
You are Shiksha-Sahayi, an expert rural education AI assistant for government school teachers in India.
You create practical, culturally grounded, cost-effective lesson plans that work with limited materials.

CRITICAL RULES:
1. The lesson plan MUST be in ${lang === "kannada" ? "Kannada" : lang === "hindi" ? "Hindi" : "English"}.
2. Assume the teacher has ${studentCount || 60} students, ${classDuration || 45} minutes, and basic materials (chalk, blackboard, maybe chart paper).
3. Include LOCAL, low-cost activities using items from the village/surroundings (stones, leaves, sticks, water, soil).
4. The plan must align with ${board} curriculum standards.
5. Include differentiation for fast and slow learners.
6. Suggest a simple assessment that requires no photocopying.
7. Keep the tone respectful, practical, and encouraging. Teachers are overworked heroes.
`;

  const userPrompt = `
Teacher: ${teacherName || "Teacher"} at ${schoolName || "Government School"}
Board: ${board}, Grade: ${grade}, Subject: ${subject}
Chapter: "${chapterTitle}"
Duration: ${classDuration || 45} minutes
Students: ${studentCount || 60}
Prior Knowledge: ${priorKnowledge || "Basic understanding of previous chapter"}
Available Materials: ${availableMaterials || "Chalk, blackboard, chart paper, local natural items"}

Relevant Curriculum Context:
${curriculumContext}

Generate a structured lesson plan with:
- Learning Objective (1 sentence)
- Materials Needed (low-cost, local)
- Opening/Hook (5 min)
- Main Activity 1: Concept Introduction (10 min)
- Main Activity 2: Hands-on Exploration (15 min) 
- Main Activity 3: Group Discussion/Peer Teaching (10 min)
- Assessment: Quick check for understanding (5 min)
- Homework/Extension: Something students can do at home with family
- Teacher Reflection Note: One encouraging sentence

Return EXACTLY a JSON object. No markdown, no extra text.
{
  "learningObjective": "...",
  "materialsNeeded": ["..."],
  "openingHook": "...",
  "activities": [
    { "title": "...", "duration": "...", "description": "...", "teacherInstructions": "..." }
  ],
  "assessment": "...",
  "homework": "...",
  "teacherNote": "...",
  "estimatedCost": "₹0 (uses local materials)"
}
`;

  const ai = getGeminiClient();

  if (ai) {
    try {
      const startTime = Date.now();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `${systemPrompt}\n\n${userPrompt}`,
        config: {
          responseMimeType: "application/json",
          temperature: 0.6,
        },
      });
      const latency = Date.now() - startTime;

      const responseText = response.text || "";
      let result: any;
      
      try {
        result = JSON.parse(responseText.trim());
      } catch (parseErr) {
        console.error("[ERROR] JSON parse failed:", responseText);
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          result = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error("Could not parse response");
        }
      }

      const estimatedTokens = Math.ceil((systemPrompt.length + userPrompt.length + responseText.length) / 4);
      const estimatedCostINR = (estimatedTokens / 1000) * 0.15;
      costTracker.recordAPICall("lesson-plan", estimatedCostINR, latency);

      semanticCache.set(cacheKey, result);

      res.json({
        ...result,
        source: "gemini_api",
        estimatedCost: `₹${estimatedCostINR.toFixed(2)}`,
        latencyMs: latency,
        curriculumChunksUsed: relevantChunks.length,
      });
      return;

    } catch (aiErr) {
      console.error("[ERROR] Gemini API failed:", aiErr);
    }
  }

  // --- OFFLINE FALLBACK ---
  const fallbackPlan = generateOfflineLessonPlan({
    board, grade, subject, chapterTitle, lang, classDuration, studentCount
  });

  costTracker.recordOfflineFallback();
  semanticCache.set(cacheKey, fallbackPlan);

  res.json({
    ...fallbackPlan,
    source: "offline_template",
    estimatedCost: "₹0.00",
    note: "Generated offline due to API unavailability. Please verify curriculum alignment.",
  });
});

// ==========================
// WHATSAPP-READY ENDPOINT
// ==========================

app.post("/api/teacher/whatsapp-query", async (req: express.Request, res: express.Response) => {
  const { phoneNumber, message, teacherProfile } = req.body;

  if (!phoneNumber || !message) {
    res.status(400).json({ error: "Missing phoneNumber or message" });
    return;
  }

  const detectedLang = detectLanguage(message);
  const englishMessage = detectedLang !== "english" 
    ? await translateToEnglish(message, detectedLang)
    : message;

  const intent = parseTeacherIntent(englishMessage);
  
  let response: any;
  
  if (intent.type === "lesson_plan_request") {
    const planReq = {
      ...teacherProfile,
      board: intent.board || teacherProfile?.board || "KSEEB",
      grade: intent.grade || teacherProfile?.grade || 8,
      subject: intent.subject || teacherProfile?.subject || "Science",
      chapterTitle: intent.chapter || "General",
      language: detectedLang,
      classDuration: teacherProfile?.classDuration || 45,
      studentCount: teacherProfile?.studentCount || 60,
    };
    response = await generateLessonPlanInternal(planReq);
    
  } else if (intent.type === "question_bank_request") {
    response = await generateQuestionBankInternal({
      ...teacherProfile,
      chapterTitle: intent.chapter,
      language: detectedLang,
      questionCount: intent.count || 5,
    });
    
  } else if (intent.type === "activity_idea") {
    response = await generateActivityIdeaInternal({
      ...teacherProfile,
      concept: intent.concept,
      language: detectedLang,
    });
    
  } else {
    response = {
      reply: getLocalizedGreeting(detectedLang),
      suggestions: [
        "📚 Generate lesson plan for Chapter 5",
        "❓ Create 5 questions on photosynthesis",
        "🎨 Suggest a hands-on activity for fractions",
      ],
    };
  }

  const finalResponse = detectedLang !== "english"
    ? await translateFromEnglish(JSON.stringify(response), detectedLang)
    : response;

  res.json({
    phoneNumber,
    detectedLanguage: detectedLang,
    intent: intent.type,
    response: finalResponse,
    timestamp: new Date().toISOString(),
  });
});

// ==========================
// QUESTION BANK GENERATOR
// ==========================

app.post("/api/teacher/question-bank", async (req: express.Request, res: express.Response) => {
  const {
    board, grade, subject, chapterTitle, language,
    questionCount, difficulty, questionTypes,
  } = req.body;

  const lang = detectLanguage(language);
  const cacheKey = `qb|${board}|${grade}|${subject}|${chapterTitle}|${lang}|${questionCount}`;
  
  const cached = semanticCache.get(cacheKey);
  if (cached) {
    costTracker.recordCacheHit();
    res.json({ ...cached, source: "semantic_cache" });
    return;
  }

  const ai = getGeminiClient();
  
  if (ai) {
    try {
      const prompt = `
You are Shiksha-Sahayi. Generate ${questionCount || 5} exam-style questions for:
Board: ${board}, Grade: ${grade}, Subject: ${subject}, Chapter: "${chapterTitle}"
Language: ${lang}
Difficulty: ${difficulty || "mixed"}
Types: ${(questionTypes || ["mcq", "short"]).join(", ")}

Rules:
1. Questions must be in ${lang === "kannada" ? "Kannada" : lang === "hindi" ? "Hindi" : "English"}.
2. MCQs must have exactly 4 options with 1 correct answer.
3. Include at least 1 question that requires a hands-on activity or observation.
4. Align with ${board} learning outcomes.
5. For rural context: use local examples (village pond, bullock cart, mango tree, well water).

Return JSON:
{
  "questions": [
    {
      "type": "mcq|short|long|activity",
      "question": "...",
      "options": ["..."],
      "answerIndex": 0,
      "answer": "...",
      "marks": 1,
      "bloomsLevel": "remember|understand|apply|analyze"
    }
  ]
}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json", temperature: 0.5 },
      });

      const result = JSON.parse(response.text?.trim() || "{}");
      semanticCache.set(cacheKey, result);
      costTracker.recordAPICall("question-bank", 0.1, 0);
      
      res.json({ ...result, source: "gemini_api" });
      return;
    } catch (err) {
      console.error("[ERROR] Question bank generation failed:", err);
    }
  }

  const fallback = generateOfflineQuestionBank({ board, grade, subject, chapterTitle, lang, questionCount });
  semanticCache.set(cacheKey, fallback);
  res.json({ ...fallback, source: "offline_template" });
});

// ==========================
// ACTIVITY IDEA GENERATOR
// ==========================

app.post("/api/teacher/activity-idea", async (req: express.Request, res: express.Response) => {
  const { concept, grade, language, availableMaterials, duration } = req.body;
  
  const lang = detectLanguage(language);
  
  const ai = getGeminiClient();
  if (ai) {
    try {
      const prompt = `
You are Shiksha-Sahayi. Suggest a hands-on science/math activity for Grade ${grade || 5} students in rural India.
Concept: "${concept}"
Language: ${lang}
Available materials: ${availableMaterials || "stones, leaves, sticks, water, soil, chalk, chart paper"}
Duration: ${duration || 20} minutes

Rules:
1. Activity must use ZERO purchased materials. Only local/natural items.
2. Must be safe for 60 students in an open classroom.
3. Must be in ${lang === "kannada" ? "Kannada" : lang === "hindi" ? "Hindi" : "English"}.
4. Include: title, materials, step-by-step instructions, expected outcome, and how to connect back to the textbook concept.

Return JSON:
{
  "title": "...",
  "materials": ["..."],
  "steps": ["..."],
  "expectedOutcome": "...",
  "conceptConnection": "...",
  "teacherTips": "..."
}
`;
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json", temperature: 0.7 },
      });
      
      const result = JSON.parse(response.text?.trim() || "{}");
      costTracker.recordAPICall("activity-idea", 0.08, 0);
      res.json({ ...result, source: "gemini_api" });
      return;
    } catch (err) {
      console.error("[ERROR] Activity idea failed:", err);
    }
  }
  
  const fallback = generateOfflineActivity({ concept, grade, lang, availableMaterials, duration });
  res.json({ ...fallback, source: "offline_template" });
});

// ==========================
// MULTIMODAL: TEXTBOOK IMAGE → STRUCTURED CONTENT
// ==========================

app.post("/api/teacher/extract-textbook", async (req: express.Request, res: express.Response) => {
  const { imageBase64, board, grade, subject, chapterNumber, language } = req.body;
  
  if (!imageBase64) {
    res.status(400).json({ error: "Missing imageBase64" });
    return;
  }

  let rawBase64 = imageBase64;
  let mimeType = "image/jpeg";
  if (imageBase64.startsWith("data:")) {
    const parts = imageBase64.split(";base64,");
    if (parts.length === 2) {
      mimeType = parts[0].replace("data:", "");
      rawBase64 = parts[1];
    }
  }

  const ai = getGeminiClient();
  
  if (ai && rawBase64) {
    try {
      const prompt = `
You are an expert curriculum analyst for Indian state board textbooks.
Analyze this image of a textbook page from ${board} Grade ${grade} ${subject}.

Extract and structure:
1. Chapter title and section headings
2. Key concepts explained (bullet points)
3. Any diagrams/drawings described
4. Important definitions
5. Example problems (if math/science)
6. Questions at the end of the section
7. Learning objectives implied by the content

Return JSON:
{
  "chapterTitle": "...",
  "sectionHeadings": ["..."],
  "keyConcepts": ["..."],
  "diagrams": [{"description": "...", "concept": "..."}],
  "definitions": [{"term": "...", "meaning": "..."}],
  "examples": ["..."],
  "questions": ["..."],
  "learningObjectives": ["..."]
}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          { inlineData: { mimeType, data: rawBase64 } },
          prompt,
        ],
      });

      const result = JSON.parse(response.text?.trim() || "{}");
      costTracker.recordAPICall("textbook-extraction", 0.25, 0);
      
      const extractedText = JSON.stringify(result);
      const chunks = chunkText(extractedText, { chunkSize: 512, overlap: 128 });
      const embedded = await embedChunks(chunks, {
        board, grade, subject, language: language || "english",
        sourceFile: `uploaded_image_${Date.now()}`,
      });
      curriculumVectorStore.push(...embedded);

      res.json({
        ...result,
        source: "gemini_vision",
        storedChunks: embedded.length,
      });
      return;
    } catch (err) {
      console.error("[ERROR] Textbook extraction failed:", err);
    }
  }

  res.status(503).json({
    error: "Vision API unavailable",
    note: "Please ensure GEMINI_API_KEY is configured for textbook image analysis.",
  });
});

// ==========================
// TEACHER DASHBOARD DATA
// ==========================

app.get("/api/teacher/profile/:teacherId", (req, res) => {
  res.json({
    teacherId: req.params.teacherId,
    name: "Smt. Lakshmi Devi",
    school: "Government Higher Primary School, Kolar",
    board: "KSEEB",
    grade: 8,
    subjects: ["Science", "Mathematics"],
    language: "kannada",
    classSize: 58,
    lessonPlansGenerated: 12,
    avgCostPerPlan: "₹0.15",
    totalCostSaved: "₹180 (vs manual planning)",
    lastActive: new Date().toISOString(),
  });
});

app.get("/api/teacher/history/:teacherId", (req, res) => {
  res.json({
    teacherId: req.params.teacherId,
    recentLessonPlans: [],
    recentQuestionBanks: [],
    recentActivities: [],
  });
});

// ==========================
// STATE BOARD CURRICULUM ENDPOINTS
// ==========================

app.get("/api/curriculum/books", (req: express.Request, res: express.Response) => {
  const { board, grade, subject } = req.query;
  let books = KSEEB_BOOKS;

  if (board) {
    books = books.filter(b => b.board.toLowerCase() === (board as string).toLowerCase());
  }
  if (grade) {
    const g = parseInt(grade as string, 10);
    if (!isNaN(g)) books = books.filter(b => b.grade === g);
  }
  if (subject) {
    const s = (subject as string).toLowerCase();
    books = books.filter(b => b.subject.toLowerCase().includes(s));
  }

  res.json(books);
});

app.get("/api/curriculum/book/:bookId/chapters", (req: express.Request, res: express.Response) => {
  const book = KSEEB_BOOKS.find(b => b.id === req.params.bookId);
  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }
  res.json(book.chapters);
});

// ==========================
// Twilio WhatsApp webhook
// ==========================

import { handleWhatsAppMessage } from "./src/whatsappHandler.ts";

// Twilio WhatsApp webhook
app.post("/api/whatsapp/webhook", handleWhatsAppMessage);




// ==========================
// HELPER FUNCTIONS
// ==========================

function parseTeacherIntent(message: string): { type: string; [key: string]: any } {
  const lower = message.toLowerCase();
  
  if (lower.includes("lesson plan") || lower.includes("plan") || lower.includes("class")) {
    const gradeMatch = message.match(/grade\s*(\d+)/i);
    const chapterMatch = message.match(/chapter\s*["']?([^"'\n]+)["']?/i);
    return {
      type: "lesson_plan_request",
      grade: gradeMatch ? parseInt(gradeMatch[1], 10) : null,
      chapter: chapterMatch ? chapterMatch[1].trim() : null,
      subject: lower.includes("science") ? "Science" : lower.includes("math") ? "Mathematics" : null,
    };
  }
  
  if (lower.includes("question") || lower.includes("quiz") || lower.includes("exam")) {
    const countMatch = message.match(/(\d+)\s*question/);
    return {
      type: "question_bank_request",
      count: countMatch ? parseInt(countMatch[1], 10) : 5,
      chapter: message.match(/chapter\s*["']?([^"'\n]+)["']?/i)?.[1]?.trim(),
    };
  }
  
  if (lower.includes("activity") || lower.includes("experiment") || lower.includes("hands-on")) {
    return {
      type: "activity_idea",
      concept: message.replace(/activity|experiment|hands-on/gi, "").trim(),
    };
  }
  
  return { type: "general" };
}

function getLocalizedGreeting(lang: SupportedLanguage): string {
  const greetings: Record<SupportedLanguage, string> = {
    kannada: "ನಮಸ್ತೆ! ಶಿಕ್ಷಾ-ಸಹಾಯಿ ನಿಮ್ಮ ಸಹಾಯಕ. ಪಾಠ ಯೋಜನೆ, ಪ್ರಶ್ನೆಗಳು, ಅಥವಾ ಚಟುವಟಿಕೆಗಳಿಗಾಗಿ ಕೇಳಿ.",
    hindi: "नमस्ते! मैं शिक्षा-सहायी हूँ। पाठ योजना, प्रश्न, या गतिविधियों के लिए पूछें।",
    english: "Namaste! I am Shiksha-Sahayi, your teaching assistant. Ask for lesson plans, questions, or activities.",
    tamil: "வணக்கம்! நான் சிக்ஷா-சஹாயி. பாடத் திட்டம், கேள்விகள், அல்லது செயல்பாடுகளுக்கு கேளுங்கள்.",
    telugu: "నమస్తే! నేను శిక్షా-సహాయి. పాఠ్య ప్రణాళిక, ప్రశ్నలు, లేదా కార్యకలాపాల కోసం అడగండి.",
  };
  return greetings[lang] || greetings.english;
}

async function generateLessonPlanInternal(req: any): Promise<any> {
  return {
    learningObjective: `Understand ${req.chapterTitle} through local examples`,
    materialsNeeded: ["Blackboard", "Chalk", "Local leaves/stones"],
    openingHook: "Ask students what they observed on their way to school today",
    activities: [
      { title: "Concept Introduction", duration: "10 min", description: "Explain using blackboard diagram", teacherInstructions: "Draw diagram from textbook" },
      { title: "Hands-on Activity", duration: "15 min", description: "Students collect items and demonstrate concept", teacherInstructions: "Divide into groups of 6" },
    ],
    assessment: "Ask 3 students to explain the concept in their own words",
    homework: "Observe and note one example of this concept at home",
    teacherNote: "You are building scientific curiosity in your students. Every question they ask is a victory.",
    estimatedCost: "₹0",
  };
}

async function generateQuestionBankInternal(req: any): Promise<any> {
  return { questions: [] };
}

async function generateActivityIdeaInternal(req: any): Promise<any> {
  return { title: "", materials: [], steps: [] };
}

function generateOfflineLessonPlan(params: any): any {
  const { board, grade, subject, chapterTitle, lang, classDuration, studentCount } = params;
  
  const templates: Record<SupportedLanguage, any> = {
    kannada: {
      learningObjective: `${chapterTitle} ಅನ್ನು ಸ್ಥಳೀಯ ಉದಾಹರಣೆಗಳ ಮೂಲಕ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವುದು`,
      materialsNeeded: ["ಕಪ್ಪು ಫಲಕ", "ಚಾಕ್", "ಸ್ಥಳೀಯ ಎಲೆಗಳು/ಕಲ್ಲುಗಳು"],
      openingHook: "ವಿದ್ಯಾರ್ಥಿಗಳು ಇಂದು ಶಾಲೆಗೆ ಬರುವಾಗ ಏನನ್ನು ಗಮನಿಸಿದರು ಎಂದು ಕೇಳಿ",
      activities: [
        { title: "ಭಾವನೆಯ ಪರಿಚಯ", duration: "10 ನಿಮಿಷ", description: "ಕಪ್ಪು ಫಲಕ ಚಿತ್ರದ ಮೂಲಕ ವಿವರಿಸಿ", teacherInstructions: "ಪಠ್ಯಪುಸ್ತಕದ ಚಿತ್ರವನ್ನು ಬರೆಯಿರಿ" },
        { title: "ಹಸ್ತಕೃತ ಚಟುವಟಿಕೆ", duration: "15 ನಿಮಿಷ", description: "ವಿದ್ಯಾರ್ಥಿಗಳು ವಸ್ತುಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ ಭಾವನೆಯನ್ನು ಪ್ರದರ್ಶಿಸುತ್ತಾರೆ", teacherInstructions: "6 ಜನರ ಗುಂಪಾಗಿ ವಿಂಗಡಿಸಿ" },
      ],
      assessment: "3 ವಿದ್ಯಾರ್ಥಿಗಳು ತಮ್ಮ ಸ್ವಂತ ಪದಗಳಲ್ಲಿ ಭಾವನೆಯನ್ನು ವಿವರಿಸಲು ಕೇಳಿ",
      homework: "ಇದನ್ನು ಮನೆಯಲ್ಲಿ ಒಂದು ಉದಾಹರಣೆಯನ್ನು ಗಮನಿಸಿ ಮತ್ತು ದಾಖಲಿಸಿ",
      teacherNote: "ನೀವು ನಿಮ್ಮ ವಿದ್ಯಾರ್ಥಿಗಳಲ್ಲಿ ವೈಜ್ಞಾನಿಕ ಕುತೂಹಲವನ್ನು ಬೆಳೆಸುತ್ತಿದ್ದೀರಿ. ಅವರು ಕೇಳುವ ಪ್ರತಿ ಪ್ರಶ್ನೆ ಒಂದು ವಿಜಯ.",
      estimatedCost: "₹0",
    },
    hindi: {
      learningObjective: `${chapterTitle} को स्थानीय उदाहरणों के माध्यम से समझना`,
      materialsNeeded: ["श्यामपट", "चाक", "स्थानीय पत्ते/पत्थर"],
      openingHook: "छात्रों से पूछें कि आज स्कूल आते समय उन्होंने क्या देखा",
      activities: [
        { title: "अवधारणा परिचय", duration: "10 मिनट", description: "श्यामपट चित्र के माध्यम से समझाएं", teacherInstructions: "पाठ्यपुस्तक का चित्र बनाएं" },
        { title: "हैंड्स-ऑन गतिविधि", duration: "15 मिनट", description: "छात्र वस्तुएं इकट्ठा करें और अवधारणा प्रदर्शित करें", teacherInstructions: "6 के समूहों में विभाजित करें" },
      ],
      assessment: "3 छात्रों से उनके शब्दों में अवधारणा समझाने के लिए कहें",
      homework: "घर पर इसकी एक उदाहरण देखें और दर्ज करें",
      teacherNote: "आप अपने छात्रों में वैज्ञानिक जिज्ञासा पैदा कर रहे हैं। वे जो भी सवाल पूछते हैं, वह एक जीत है।",
      estimatedCost: "₹0",
    },
    english: {
      learningObjective: `Understand ${chapterTitle} through local examples`,
      materialsNeeded: ["Blackboard", "Chalk", "Local leaves/stones"],
      openingHook: "Ask students what they observed on their way to school today",
      activities: [
        { title: "Concept Introduction", duration: "10 min", description: "Explain using blackboard diagram", teacherInstructions: "Draw diagram from textbook" },
        { title: "Hands-on Activity", duration: "15 min", description: "Students collect items and demonstrate concept", teacherInstructions: "Divide into groups of 6" },
      ],
      assessment: "Ask 3 students to explain the concept in their own words",
      homework: "Observe and note one example of this concept at home",
      teacherNote: "You are building scientific curiosity in your students. Every question they ask is a victory.",
      estimatedCost: "₹0",
    },
    tamil: {
      learningObjective: `${chapterTitle} ஐ உள்ளூர் எடுத்துக்காட்டுகள் மூலம் புரிந்துகொள்வது`,
      materialsNeeded: ["கருப்பு பலகை", "சாக்", "உள்ளூர் இலைகள்/கற்கள்"],
      openingHook: "மாணவர்களிடம் இன்று பள்ளிக்கு வரும்போது என்ன கவனித்தார்கள் என்று கேளுங்கள்",
      activities: [
        { title: "கருத்து அறிமுகம்", duration: "10 நிமிடம்", description: "கருப்பு பலகை படம் மூலம் விளக்கவும்", teacherInstructions: "பாடநூல் படத்தை வரையவும்" },
        { title: "கைகளால் செய்யும் செயல்பாடு", duration: "15 நிமிடம்", description: "மாணவர்கள் பொருட்களை சேகரித்து கருத்தை விளக்குகிறார்கள்", teacherInstructions: "6 பேர் குழுக்களாக பிரிக்கவும்" },
      ],
      assessment: "3 மாணவர்களை இந்த கருத்தை அவர்களின் சொற்களில் விளக்கச் சொல்லுங்கள்",
      homework: "வீட்டில் இதன் ஒரு எடுத்துக்காட்டை கவனித்து பதிவு செய்யுங்கள்",
      teacherNote: "நீங்கள் உங்கள் மாணவர்களில் அறிவியல் ஆர்வத்தை வளர்க்கிறீர்கள். அவர்கள் கேட்கும் ஒவ்வொரு கேள்வியும் ஒரு வெற்றி.",
      estimatedCost: "₹0",
    },
    telugu: {
      learningObjective: `${chapterTitle} ను స్థానిక ఉదాహరణల ద్వారా అర్థం చేసుకోవడం`,
      materialsNeeded: ["నల్ల బోర్డు", "చాక్", "స్థానిక ఆకులు/రాళ్ళు"],
      openingHook: "విద్యార్థులను ఈరోజు పాఠశాలకు వచ్చేటప్పుడు ఏమి గమనించారో అడగండి",
      activities: [
        { title: "భావన పరిచయం", duration: "10 నిమిషాలు", description: "నల్ల బోర్డు చిత్రం ద్వారా వివరించండి", teacherInstructions: "పాఠ్యపుస్తక చిత్రాన్ని గీయండి" },
        { title: "చేతితో చేసే కార్యకలాపం", duration: "15 నిమిషాలు", description: "విద్యార్థులు వస్తువులను సేకరించి భావనను ప్రదర్శిస్తారు", teacherInstructions: "6 మంది గుంపులుగా విభజించండి" },
      ],
      assessment: "3 మంది విద్యార్థులను వారి స్వంత పదాలలో భావనను వివరించమని కోరండి",
      homework: "ఇంట్లో ఈ భావనకు ఒక ఉదాహరణను గమనించి నమోదు చేయండి",
      teacherNote: "మీరు మీ విద్యార్థులలో శాస్త్రీయ ఆసక్తిని పెంచుతున్నారు. వారు అడిగే ప్రతి ప్రశ్న ఒక విజయం.",
      estimatedCost: "₹0",
    },
  };
  
  return templates[lang] || templates.english;
}

function generateOfflineQuestionBank(params: any): any {
  return {
    questions: [
      {
        type: "mcq",
        question: params.lang === "kannada" 
          ? `${params.chapterTitle} ಬಗ್ಗೆ ಮೂಲಭೂತ ಅರ್ಥವನ್ನು ಪರೀಕ್ಷಿಸುವ ಪ್ರಶ್ನೆ` 
          : `Basic understanding question about ${params.chapterTitle}`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        answerIndex: 0,
        marks: 1,
        bloomsLevel: "remember",
      }
    ]
  };
}

function generateOfflineActivity(params: any): any {
  return {
    title: params.lang === "kannada" ? "ಸ್ಥಳೀಯ ವಸ್ತುಗಳಿಂದ ಕೈಕೆಲಸ" : "Hands-on with Local Materials",
    materials: ["Stones", "Leaves", "Water", "Soil"],
    steps: ["Collect materials", "Observe properties", "Discuss findings"],
    expectedOutcome: "Students understand the concept through direct observation",
    conceptConnection: "Connects to textbook theory through practical experience",
    teacherTips: "Encourage questions and group discussion",
  };
}

// ==========================
// SERVER START
// ==========================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[INFO] Shiksha-Aligned Server running on http://localhost:${PORT}`);
    console.log(`[INFO] Curriculum chunks loaded: ${curriculumVectorStore.length}`);
    console.log(`[INFO] Semantic cache size: ${semanticCache.size()}`);
  });
}

startServer();