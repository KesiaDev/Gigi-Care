/**
 * useRateLimit – Client-side rate limiting for sensitive actions
 * AI report, photo upload, messages
 */
import { useState, useCallback } from "react";

const LIMITS = {
  ai_report: { max: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour
  photo_upload: { max: 20, windowMs: 60 * 1000 },  // 20 per minute
  message: { max: 30, windowMs: 60 * 1000 },       // 30 per minute
} as const;

type LimitKey = keyof typeof LIMITS;

const storage: Record<string, number[]> = {};

function getKey(k: LimitKey, userId?: string): string {
  return `ratelimit_${k}_${userId || "anon"}`;
}

function cleanup(key: string, windowMs: number): number[] {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (storage[key] || []).filter((t) => t > cutoff);
  storage[key] = timestamps;
  return timestamps;
}

export function useRateLimit(limitKey: LimitKey, userId?: string) {
  const [blocked, setBlocked] = useState(false);
  const config = LIMITS[limitKey];
  const key = getKey(limitKey, userId);

  const check = useCallback((): boolean => {
    const timestamps = cleanup(key, config.windowMs);
    if (timestamps.length >= config.max) {
      setBlocked(true);
      return false;
    }
    return true;
  }, [key, config]);

  const record = useCallback((): void => {
    const timestamps = storage[key] || [];
    timestamps.push(Date.now());
    storage[key] = timestamps;
  }, [key]);

  const tryAction = useCallback((): boolean => {
    if (!check()) return false;
    record();
    return true;
  }, [check, record]);

  return { tryAction, check, blocked };
}
