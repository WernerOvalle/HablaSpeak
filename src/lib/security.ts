import { NextResponse } from 'next/server';

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export function clientIp(req: Request) {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown';
  return req.headers.get('x-real-ip') || 'unknown';
}

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  if (current.count >= limit) {
    return { ok: false, remaining: 0, retryAfter: Math.ceil((current.resetAt - now) / 1000) };
  }
  current.count += 1;
  return { ok: true, remaining: limit - current.count };
}

export function assertSameOrigin(req: Request) {
  const site = req.headers.get('sec-fetch-site');
  if (site === 'same-origin' || site === 'none') return true;
  if (site) return false;

  const origin = req.headers.get('origin');
  if (!origin || origin === 'null') return false;

  const allowed = process.env.NEXTAUTH_URL;
  if (!allowed) return false;
  try {
    return new URL(origin).origin === new URL(allowed).origin;
  } catch {
    return false;
  }
}

export function rejectCrossOrigin() {
  return NextResponse.json({ error: 'Origen no permitido' }, { status: 403 });
}

export function tooMany(retryAfter = 60) {
  return NextResponse.json(
    { error: 'Demasiados intentos. Espera un momento.' },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } }
  );
}

export function normalizeEmail(value: unknown) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (email.length > 120) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export function cleanText(value: unknown, max: number) {
  if (typeof value !== 'string') return null;
  const text = value.replace(/\s+/g, ' ').trim();
  if (!text || text.length > max) return null;
  return text;
}

export function cleanMultiline(value: unknown, max: number) {
  if (typeof value !== 'string') return null;
  const text = value.replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
  if (!text || text.length > max) return null;
  return text;
}

const SAFE_HOSTS = [
  'youtube.com',
  'www.youtube.com',
  'youtu.be',
  'vimeo.com',
  'www.vimeo.com',
  'drive.google.com',
  'docs.google.com',
  'zoom.us',
  'www.zoom.us',
];

const DOWNLOAD_HOSTS = [
  'drive.google.com',
  'docs.google.com',
  'dropbox.com',
  'www.dropbox.com',
  'onedrive.live.com',
  '1drv.ms',
];

export function safeContentUrl(value: unknown) {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw) return null;
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  const host = parsed.hostname.toLowerCase();
  const allowed = SAFE_HOSTS.some((item) => host === item || host.endsWith(`.${item}`));
  if (!allowed) return null;
  return parsed.toString();
}

export function safeDownloadUrl(value: unknown) {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw) return null;
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  const host = parsed.hostname.toLowerCase();
  const allowed = DOWNLOAD_HOSTS.some((item) => host === item || host.endsWith(`.${item}`));
  if (!allowed) return null;
  return parsed.toString();
}

export function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}
