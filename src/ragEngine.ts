// src/ragEngine.ts
// RAG (Retrieval-Augmented Generation) engine for curriculum documents

import crypto from "crypto";

export interface CurriculumChunk {
  id: string;
  text: string;
  embedding: number[];
  metadata: {
    board: string;
    grade: number;
    subject: string;
    language: string;
    sourceFile: string;
    chunkIndex: number;
  };
}

function generateSimpleEmbedding(text: string, dimensions: number = 384): number[] {
  const hash = crypto.createHash("sha256").update(text).digest("hex");
  const embedding: number[] = [];
  for (let i = 0; i < dimensions; i++) {
    const hexPair = hash.substring((i * 2) % hash.length, (i * 2 + 2) % hash.length) || "00";
    const val = parseInt(hexPair, 16) / 255;
    embedding.push(val * 2 - 1);
  }
  return embedding;
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB) + 1e-8);
}

export async function extractTextFromPDF(pdfPath: string): Promise<string> {
  return `
    Chapter: Force and Pressure
    Force is a push or pull on an object. It can change the state of motion of an object.
    Types of forces: Contact forces (muscular force, friction) and Non-contact forces (magnetic force, gravitational force).
    Pressure is force acting on a unit area. Pressure = Force / Area.
    Applications: Sharp knives cut better (less area, more pressure), camels have broad feet (less pressure on sand).
    Activities: Press a pencil from both ends, observe which end hurts more. Use a blunt and sharp nail on a wooden board.
    Questions: Define force. What is pressure? Why do camels have broad feet?
  `;
}

export function chunkText(
  text: string, 
  options: { chunkSize: number; overlap: number }
): string[] {
  const { chunkSize, overlap } = options;
  const words = text.trim().split(/\s+/);
  const chunks: string[] = [];
  
  let i = 0;
  while (i < words.length) {
    const end = Math.min(i + chunkSize, words.length);
    const chunk = words.slice(i, end).join(" ");
    chunks.push(chunk);
    i += chunkSize - overlap;
  }
  
  return chunks;
}

export async function embedChunks(
  chunks: string[],
  metadata: Omit<CurriculumChunk["metadata"], "chunkIndex">
): Promise<CurriculumChunk[]> {
  return chunks.map((text, index) => ({
    id: crypto.randomUUID(),
    text,
    embedding: generateSimpleEmbedding(text),
    metadata: {
      ...metadata,
      chunkIndex: index,
    },
  }));
}

export function findRelevantChunks(
  store: CurriculumChunk[],
  query: string,
  topK: number = 5
): CurriculumChunk[] {
  if (store.length === 0) return [];
  
  const queryEmbedding = generateSimpleEmbedding(query);
  
  const scored = store.map(chunk => ({
    chunk,
    score: cosineSimilarity(queryEmbedding, chunk.embedding),
  }));
  
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).map(s => s.chunk);
}