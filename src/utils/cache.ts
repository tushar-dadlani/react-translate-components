/**
 * In-memory translation cache
 * Caches translations to avoid redundant model inference
 */

export class TranslationCache {
  private cache: Map<string, string>;
  private maxSize: number;

  constructor(maxSize = 1000) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }

  /**
   * Generate cache key from translation parameters
   */
  private makeKey(text: string, srcLang: string, tgtLang: string): string {
    return `${srcLang}:${tgtLang}:${text}`;
  }

  /**
   * Get cached translation if available
   */
  get(text: string, srcLang: string, tgtLang: string): string | undefined {
    const key = this.makeKey(text, srcLang, tgtLang);
    return this.cache.get(key);
  }

  /**
   * Store translation in cache
   */
  set(text: string, srcLang: string, tgtLang: string, translation: string): void {
    const key = this.makeKey(text, srcLang, tgtLang);

    // Evict oldest entries if cache is full (simple LRU-like behavior)
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, translation);
  }

  /**
   * Check if translation exists in cache
   */
  has(text: string, srcLang: string, tgtLang: string): boolean {
    const key = this.makeKey(text, srcLang, tgtLang);
    return this.cache.has(key);
  }

  /**
   * Clear all cached translations
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get current cache size
   */
  get size(): number {
    return this.cache.size;
  }
}

// Singleton instance for global use
export const translationCache = new TranslationCache();
