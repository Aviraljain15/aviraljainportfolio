interface BucketEntry {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const BURST_COOLDOWN_MS = 10 * 1000; // 10 seconds between consecutive sends per IP
const DUPLICATE_TTL_MS = 60 * 1000; // 60 seconds duplicate-payload suppression

const ipBuckets = new Map<string, BucketEntry>();
const recentFingerprints = new Map<string, number>();

function pruneExpired(now: number) {
  for (const [key, entry] of ipBuckets.entries()) {
    const active = entry.timestamps.filter((ts) => now - ts < WINDOW_MS);
    if (active.length === 0) {
      ipBuckets.delete(key);
    } else {
      entry.timestamps = active;
    }
  }

  for (const [fp, ts] of recentFingerprints.entries()) {
    if (now - ts >= DUPLICATE_TTL_MS) {
      recentFingerprints.delete(fp);
    }
  }
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

export function checkRateLimit(key: string): RateLimitResult {
  const now = Date.now();
  if (ipBuckets.size > 500 || recentFingerprints.size > 500) {
    pruneExpired(now);
  }

  const entry = ipBuckets.get(key) ?? { timestamps: [] };
  const active = entry.timestamps.filter((ts) => now - ts < WINDOW_MS);

  const last = active[active.length - 1];
  if (last && now - last < BURST_COOLDOWN_MS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((BURST_COOLDOWN_MS - (now - last)) / 1000)
    );
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  if (active.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = active[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000)
    );
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  active.push(now);
  ipBuckets.set(key, { timestamps: active });

  return {
    allowed: true,
    remaining: Math.max(0, MAX_REQUESTS_PER_WINDOW - active.length),
    retryAfterSeconds: 0,
  };
}

export function releaseRateLimitSlot(key: string) {
  const entry = ipBuckets.get(key);
  if (!entry || entry.timestamps.length === 0) return;
  entry.timestamps.pop();
  if (entry.timestamps.length === 0) {
    ipBuckets.delete(key);
  }
}

export function isDuplicateSubmission(fingerprint: string): boolean {
  const now = Date.now();
  const seenAt = recentFingerprints.get(fingerprint);
  return Boolean(seenAt && now - seenAt < DUPLICATE_TTL_MS);
}

export function recordSubmissionFingerprint(fingerprint: string) {
  recentFingerprints.set(fingerprint, Date.now());
}
