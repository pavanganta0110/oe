import Redis from 'ioredis';

/**
 * Lightweight Redis‑backed cache service used across the AI infrastructure.
 *
 * Features:
 *  - get / set with optional TTL (seconds)
 *  - remember – cache‑then‑execute pattern
 *  - invalidate single key
 *  - invalidateByPattern (scan & delete)
 *  - exists / ttl helpers
 *
 * The service degrades gracefully: if the Redis connection is unavailable, it
 * falls back to a highly reliable in-memory Map structure, allowing execution
 * of playbooks and retrieval pipelines under any system state.
 */
class AiCacheService {
  private client: Redis | null = null;
  private isAvailable: boolean = false;
  private memoryDb: Map<string, string> = new Map();

  constructor() {
    const redisUrl = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
    try {
      this.client = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        connectTimeout: 500,
        reconnectOnError: () => false,
      });
      
      this.client.on('ready', () => {
        this.isAvailable = true;
      });
      
      this.client.on('error', (err: any) => {
        this.isAvailable = false;
      });
      
      if (this.client.status === 'ready') {
        this.isAvailable = true;
      }
    } catch (e) {
      this.isAvailable = false;
    }
  }

  private async ensureClient(): Promise<boolean> {
    return !!this.client && this.isAvailable;
  }

  async get<T>(key: string): Promise<T | null> {
    if (!(await this.ensureClient())) {
      const memVal = this.memoryDb.get(key);
      return memVal ? (JSON.parse(memVal) as T) : null;
    }
    try {
      const raw = await this.client!.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch (e) {
      const memVal = this.memoryDb.get(key);
      return memVal ? (JSON.parse(memVal) as T) : null;
    }
  }

  async set(key: string, value: any, ttlSec?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    this.memoryDb.set(key, serialized);

    if (!(await this.ensureClient())) return;
    try {
      if (ttlSec) {
        await this.client!.set(key, serialized, 'EX', ttlSec);
      } else {
        await this.client!.set(key, serialized);
      }
    } catch (e) {
      // Degrades gracefully to memoryDb only
    }
  }

  async remember<T>(key: string, ttlSec: number, callback: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached) return cached;
    const result = await callback();
    await this.set(key, result, ttlSec);
    return result;
  }

  async invalidate(key: string): Promise<void> {
    this.memoryDb.delete(key);
    if (!(await this.ensureClient())) return;
    try {
      await this.client!.del(key);
    } catch (e) {
      // Degrades gracefully
    }
  }

  /** Delete keys matching a pattern using SCAN to avoid blocking. */
  async invalidateByPattern(pattern: string): Promise<void> {
    const regexPattern = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
    for (const key of this.memoryDb.keys()) {
      if (regexPattern.test(key)) {
        this.memoryDb.delete(key);
      }
    }

    if (!(await this.ensureClient())) return;
    try {
      let cursor = '0';
      do {
        const [nextCursor, keys] = await this.client!.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
        cursor = nextCursor;
        if (keys.length) {
          await this.client!.del(...keys);
        }
      } while (cursor !== '0');
    } catch (e) {
      // Degrades gracefully
    }
  }

  async exists(key: string): Promise<boolean> {
    if (!(await this.ensureClient())) {
      return this.memoryDb.has(key);
    }
    try {
      const result = await this.client!.exists(key);
      return result === 1;
    } catch (e) {
      return this.memoryDb.has(key);
    }
  }

  async ttl(key: string): Promise<number | null> {
    if (!(await this.ensureClient())) return null;
    try {
      const ttl = await this.client!.ttl(key);
      return ttl >= 0 ? ttl : null;
    } catch (e) {
      return null;
    }
  }
}

export default new AiCacheService();
