// src/semanticCache.ts
// Semantic caching for teacher queries

import crypto from "crypto";

interface CacheEntry {
  key: string;
  value: any;
  timestamp: number;
  hitCount: number;
}

export class SemanticCache {
  private cache: Map<string, CacheEntry> = new Map();
  private maxSize: number = 1000;
  private ttlMs: number = 7 * 24 * 60 * 60 * 1000; // 7 days

  private normalizeKey(key: string): string {
    return key
      .toLowerCase()
      .replace(/[^a-z0-9\s|]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  private hashKey(key: string): string {
    return crypto.createHash("sha256").update(key).digest("hex").substring(0, 16);
  }

  get(key: string): any | null {
    const normalized = this.normalizeKey(key);
    const hash = this.hashKey(normalized);
    const entry = this.cache.get(hash);

    if (!entry) return null;

    if (Date.now() - entry.timestamp > this.ttlMs) {
      this.cache.delete(hash);
      return null;
    }

    entry.hitCount++;
    return entry.value;
  }

  set(key: string, value: any): void {
    const normalized = this.normalizeKey(key);
    const hash = this.hashKey(normalized);

    if (this.cache.size >= this.maxSize) {
      const oldest = Array.from(this.cache.entries())
        .sort((a, b) => a[1].timestamp - b[1].timestamp)[0];
      if (oldest) this.cache.delete(oldest[0]);
    }

    this.cache.set(hash, {
      key: normalized,
      value,
      timestamp: Date.now(),
      hitCount: 0,
    });
  }

  size(): number {
    return this.cache.size;
  }

  getStats(): { size: number; hitRate: number; totalHits: number } {
    const entries = Array.from(this.cache.values());
    const totalHits = entries.reduce((sum, e) => sum + e.hitCount, 0);
    const hitRate = entries.length > 0 ? totalHits / entries.length : 0;
    return { size: this.cache.size, hitRate, totalHits };
  }

  clear(): void {
    this.cache.clear();
  }
}