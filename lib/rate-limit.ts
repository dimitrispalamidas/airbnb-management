import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { serverEnv } from "@/lib/env";

let redis: Redis | null = null;
function getRedis(): Redis | null {
  if (
    !serverEnv.UPSTASH_REDIS_REST_URL ||
    !serverEnv.UPSTASH_REDIS_REST_TOKEN
  ) {
    return null;
  }
  if (!redis) {
    redis = new Redis({
      url: serverEnv.UPSTASH_REDIS_REST_URL,
      token: serverEnv.UPSTASH_REDIS_REST_TOKEN,
    });
  }
  return redis;
}

export function makeLimiter(
  prefix: string,
  requests: number,
  windowSec: number,
) {
  const r = getRedis();
  if (!r) return null;
  return new Ratelimit({
    redis: r,
    limiter: Ratelimit.slidingWindow(requests, `${windowSec} s`),
    analytics: true,
    prefix: `rl:${prefix}`,
  });
}

export const limiters = {
  inquiry: () => makeLimiter("inquiry", 3, 60),
  bookingQuote: () => makeLimiter("booking-quote", 10, 60),
  bookingCheckout: () => makeLimiter("booking-checkout", 5, 300),
  auth: () => makeLimiter("auth", 5, 60),
};

export async function checkLimit(
  limiter: Ratelimit | null,
  identifier: string,
): Promise<{ success: boolean; remaining: number }> {
  if (!limiter) return { success: true, remaining: Infinity };
  const result = await limiter.limit(identifier);
  return { success: result.success, remaining: result.remaining };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return headers.get("x-real-ip") || "unknown";
}
