import { Redis } from "@upstash/redis";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Tiny key-value layer. Production: Upstash Redis. Local dev: memory + a JSON file.
 * Only the operations the app needs, so both backends behave the same.
 */
export interface Store {
  readonly kind: "redis" | "memory";
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  /** SET key value NX EX ttl. True if we got it. */
  setNX(key: string, value: string, ttlSeconds: number): Promise<boolean>;
  /** Delete key only if it still holds `value` (so we never release someone else's lock). */
  delIfEquals(key: string, value: string): Promise<void>;
  /** INCR with an expiry set on first increment. Returns the new count. */
  incr(key: string, ttlSeconds: number): Promise<number>;
  del(key: string): Promise<void>;
}

function redisEnv(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

class RedisStore implements Store {
  readonly kind = "redis" as const;
  constructor(private redis: Redis) {}
  async get<T>(key: string) {
    return (await this.redis.get<T>(key)) ?? null;
  }
  async set(key: string, value: unknown) {
    await this.redis.set(key, value);
  }
  async setNX(key: string, value: string, ttlSeconds: number) {
    return (await this.redis.set(key, value, { nx: true, ex: ttlSeconds })) === "OK";
  }
  async delIfEquals(key: string, value: string) {
    await this.redis.eval(
      'if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end',
      [key],
      [value],
    );
  }
  async incr(key: string, ttlSeconds: number) {
    const n = await this.redis.incr(key);
    if (n === 1) await this.redis.expire(key, ttlSeconds);
    return n;
  }
  async del(key: string) {
    await this.redis.del(key);
  }
}

type MemCell = { value: unknown; expiresAt: number | null };

class MemoryStore implements Store {
  readonly kind = "memory" as const;
  private cells = new Map<string, MemCell>();
  private file: string;

  constructor() {
    // Vercel's filesystem is read-only outside /tmp; locally we keep it in the project.
    const dir = process.env.VERCEL ? "/tmp" : path.join(process.cwd(), ".data");
    this.file = path.join(dir, "sunkhak-store.json");
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, "utf8")) as Record<string, unknown>;
      for (const [k, v] of Object.entries(raw)) this.cells.set(k, { value: v, expiresAt: null });
    } catch {
      /* first run */
    }
  }
  private live(key: string): MemCell | undefined {
    const c = this.cells.get(key);
    if (c && c.expiresAt !== null && c.expiresAt <= Date.now()) {
      this.cells.delete(key);
      return undefined;
    }
    return c;
  }
  private persist() {
    try {
      const out: Record<string, unknown> = {};
      for (const [k, c] of this.cells) if (c.expiresAt === null) out[k] = c.value;
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      fs.writeFileSync(this.file, JSON.stringify(out));
    } catch (err) {
      console.warn("[sunkhak] kunde inte skriva lokal lagringsfil:", (err as Error).message);
    }
  }
  async get<T>(key: string) {
    const c = this.live(key);
    // Clone so callers can't mutate stored state without calling set().
    return c ? (structuredClone(c.value) as T) : null;
  }
  async set(key: string, value: unknown) {
    this.cells.set(key, { value: structuredClone(value), expiresAt: null });
    this.persist();
  }
  async setNX(key: string, value: string, ttlSeconds: number) {
    if (this.live(key)) return false;
    this.cells.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
    return true;
  }
  async delIfEquals(key: string, value: string) {
    if (this.live(key)?.value === value) this.cells.delete(key);
  }
  async incr(key: string, ttlSeconds: number) {
    const c = this.live(key);
    if (c) {
      c.value = (c.value as number) + 1;
      return c.value as number;
    }
    this.cells.set(key, { value: 1, expiresAt: Date.now() + ttlSeconds * 1000 });
    return 1;
  }
  async del(key: string) {
    this.cells.delete(key);
    this.persist();
  }
}

const g = globalThis as unknown as { __sunkhakStore?: Store };

export function getStore(): Store {
  if (g.__sunkhakStore) return g.__sunkhakStore;
  const env = redisEnv();
  if (env) {
    g.__sunkhakStore = new RedisStore(new Redis({ url: env.url, token: env.token }));
  } else {
    console.warn(
      "[sunkhak] VARNING: ingen Redis konfigurerad (KV_REST_API_URL/KV_REST_API_TOKEN eller UPSTASH_REDIS_REST_URL/TOKEN saknas). " +
        "Använder minne + lokal fil. Duger för lokal utveckling, INTE för Vercel – där försvinner datan och låset gäller inte mellan instanser.",
    );
    g.__sunkhakStore = new MemoryStore();
  }
  return g.__sunkhakStore;
}

const LOCK_KEY = "sunkhak:lock";
const LOCK_TTL_SECONDS = 30;

export class BusyError extends Error {
  constructor() {
    super("lock busy");
  }
}

/** Runs fn while holding the single global lock. Check-and-insert must happen in here. */
export async function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const store = getStore();
  const token = randomUUID();
  const deadline = Date.now() + 12_000;
  let wait = 40;
  while (!(await store.setNX(LOCK_KEY, token, LOCK_TTL_SECONDS))) {
    if (Date.now() > deadline) throw new BusyError();
    await new Promise((r) => setTimeout(r, wait + Math.random() * 40));
    wait = Math.min(wait * 1.6, 400);
  }
  try {
    return await fn();
  } finally {
    await store.delIfEquals(LOCK_KEY, token).catch(() => {});
  }
}
