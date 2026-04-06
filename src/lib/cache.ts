/**
 * Lightweight in-process LRU cache with TTL.
 * Works across requests in the same Node.js process via globalThis.
 *
 * Usage:
 *   const data = await cache.get("key", () => expensiveQuery(), ttlMs)
 *   cache.del("key")          // manual invalidation
 *   cache.delPrefix("items/") // invalidate a whole namespace
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  /** insertion order — used for LRU eviction */
  lruTick: number;
}

class LRUCache {
  private store = new Map<string, CacheEntry<unknown>>();
  private tick = 0;

  constructor(private readonly maxSize = 500) {}

  /** Get or populate an entry. `ttl` defaults to 30 s. */
  async get<T>(key: string, fetcher: () => Promise<T>, ttl = 30_000): Promise<T> {
    const now = Date.now();
    const entry = this.store.get(key) as CacheEntry<T> | undefined;

    if (entry && entry.expiresAt > now) {
      entry.lruTick = ++this.tick; // refresh LRU position
      return entry.value;
    }

    const value = await fetcher();
    this.set(key, value, ttl);
    return value;
  }

  set<T>(key: string, value: T, ttl = 30_000): void {
    if (this.store.size >= this.maxSize) this.evict();
    this.store.set(key, { value, expiresAt: Date.now() + ttl, lruTick: ++this.tick });
  }

  del(key: string): void {
    this.store.delete(key);
  }

  delPrefix(prefix: string): void {
    for (const k of this.store.keys()) {
      if (k.startsWith(prefix)) this.store.delete(k);
    }
  }

  /** Evict expired entries first, then LRU if still over limit. */
  private evict(): void {
    const now = Date.now();
    // 1. remove expired
    for (const [k, v] of this.store) {
      if (v.expiresAt <= now) this.store.delete(k);
    }
    // 2. if still full, remove oldest LRU entries (20 % of maxSize)
    if (this.store.size >= this.maxSize) {
      const sorted = [...this.store.entries()].sort((a, b) => a[1].lruTick - b[1].lruTick);
      const toRemove = Math.ceil(this.maxSize * 0.2);
      sorted.slice(0, toRemove).forEach(([k]) => this.store.delete(k));
    }
  }
}

// ── Singleton bound to the Node.js process ─────────────────────────────────
const g = globalThis as unknown as { __appCache?: LRUCache };
if (!g.__appCache) g.__appCache = new LRUCache(500);

export const cache = g.__appCache;

// ── TTL constants (ms) ─────────────────────────────────────────────────────
export const TTL = {
  /** Public item list — changes infrequently */
  ITEM_LIST:   30_000,
  /** Single item detail */
  ITEM_DETAIL: 60_000,
  /** Comments list */
  COMMENTS:    15_000,
  /** Admin stats */
  STATS:       10_000,
  /** Admin user list */
  USER_LIST:   20_000,
} as const;
