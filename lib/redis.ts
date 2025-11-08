import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

// Initialize Redis client
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// Rate limiters
export const anonymousRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(20, "1 d"),
  analytics: true,
  prefix: "ratelimit:anonymous",
});

export const authenticatedRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, "1 d"),
  analytics: true,
  prefix: "ratelimit:authenticated",
});

// Cache model lists with 24h TTL
export async function getCachedModels(providerId: string) {
  const cacheKey = `models:${providerId}`;
  const cached = await redis.get(cacheKey);
  return cached;
}

export async function setCachedModels(providerId: string, models: any) {
  const cacheKey = `models:${providerId}`;
  // 24 hour TTL
  await redis.set(cacheKey, models, { ex: 86400 });
}
