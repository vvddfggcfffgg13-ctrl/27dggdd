/**
 * نظام المزامنة مع توقيت الخادم الموثوق لمنع تجاوز موعد الفتح بتغيير ساعة الجهاز.
 */

export const DEFAULT_TIMEZONE = 'Asia/Baghdad';
export const DEFAULT_UNLOCK_LOCAL = '2027-01-01T00:00';
export const DEFAULT_UNLOCK_ISO = '2026-12-31T21:00:00.000Z'; // 2027-01-01 00:00:00 Asia/Baghdad (UTC+3)

let cachedOffsetMs = 0;
let hasSynced = false;

export async function syncServerTime(): Promise<number> {
  try {
    const start = Date.now();
    const res = await fetch('/api/time', { cache: 'no-store' });
    if (!res.ok) throw new Error('time endpoint unavailable');
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('non-json time response');
    }
    const data = (await res.json()) as { serverTimeMs?: number };
    if (typeof data?.serverTimeMs !== 'number' || !Number.isFinite(data.serverTimeMs)) {
      throw new Error('invalid serverTimeMs');
    }
    const end = Date.now();
    const latency = Math.max(0, (end - start) / 2);
    cachedOffsetMs = data.serverTimeMs - (start + latency);
    hasSynced = true;
    return end + cachedOffsetMs;
  } catch {
    return Date.now() + cachedOffsetMs;
  }
}

export function getTrustedNowMs(): number {
  return Date.now() + cachedOffsetMs;
}

export function isServerTimeSynced(): boolean {
  return hasSynced;
}

/**
 * Known fixed offsets for common Middle East / international zones
 * plus Intl fallback for accurate conversion of datetime-local input to UTC Date.
 */
const TIMEZONE_OPTIONS = [
  { value: 'Asia/Baghdad', label: 'بغداد (UTC+3)', offsetMinutes: 180 },
  { value: 'Asia/Riyadh', label: 'الرياض (UTC+3)', offsetMinutes: 180 },
  { value: 'Asia/Kuwait', label: 'الكويت (UTC+3)', offsetMinutes: 180 },
  { value: 'Asia/Dubai', label: 'دبي (UTC+4)', offsetMinutes: 240 },
  { value: 'Africa/Cairo', label: 'القاهرة (UTC+2)', offsetMinutes: 120 },
  { value: 'Europe/Istanbul', label: 'إسطنبول (UTC+3)', offsetMinutes: 180 },
  { value: 'Europe/London', label: 'لندن (UTC+0)', offsetMinutes: 0 },
  { value: 'UTC', label: 'التوقيت العالمي (UTC)', offsetMinutes: 0 },
];

export { TIMEZONE_OPTIONS };

export function localDateTimeToUtcDate(localStr: string, timezone: string): Date {
  // Expected format: YYYY-MM-DDTHH:mm
  const match = localStr.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return new Date(DEFAULT_UNLOCK_ISO);

  const [, y, m, d, hh, mm] = match;
  const tz = TIMEZONE_OPTIONS.find((t) => t.value === timezone);
  const offsetMin = tz ? tz.offsetMinutes : 180;

  const utcMs =
    Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), 0) -
    offsetMin * 60 * 1000;
  return new Date(utcMs);
}

export function utcMsToLocalInput(utcMs: number, timezone: string): string {
  const tz = TIMEZONE_OPTIONS.find((t) => t.value === timezone);
  const offsetMin = tz ? tz.offsetMinutes : 180;
  const shifted = new Date(utcMs + offsetMin * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

export function formatUnlockArabic(utcMs: number, timezone: string): string {
  try {
    return new Intl.DateTimeFormat('ar-IQ', {
      timeZone: timezone,
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(utcMs));
  } catch {
    return new Date(utcMs).toLocaleString('ar');
  }
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

export function getCountdownParts(targetMs: number, nowMs: number): CountdownParts {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, totalMs: diff };
}
